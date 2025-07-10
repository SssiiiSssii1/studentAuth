import { CACHE_MANAGER } from '@nestjs/cache-manager'
import { Inject, Injectable, Logger } from '@nestjs/common'
import type { Cache } from 'cache-manager'
import {
  CacheInvalidationEvent,
  CacheStats,
  ScanResult,
} from '../../interfaces/cache-monitoring.interfaces'

@Injectable()
export class CacheMonitoringService {
  private readonly logger = new Logger(CacheMonitoringService.name)
  private readonly invalidationHistory: CacheInvalidationEvent[] = []
  private readonly maxHistorySize = 1000
  private readonly SCAN_BATCH_SIZE = 500

  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) { }

  /**
   * Record a cache invalidation event
   */
  recordInvalidation(
    entityName: string,
    operation: string,
    keysInvalidated: number,
    patterns: string[],
  ): void {
    const event: CacheInvalidationEvent = {
      timestamp: new Date(),
      entityName,
      operation,
      keysInvalidated,
      patterns,
    }

    this.invalidationHistory.push(event)

    // Keep history size manageable
    if (this.invalidationHistory.length > this.maxHistorySize) {
      this.invalidationHistory.shift()
    }

    this.logger.debug(
      `Cache invalidation: ${entityName} ${operation} - ${keysInvalidated} keys invalidated`,
    )
  }

  /**
   * Prevents memory spikes by paginating through keys
   */
  async getCacheStats(): Promise<CacheStats> {
    try {
      const store = (this.cacheManager as any).store

      if (!store) {
        return this.getEmptyCacheStats()
      }

      const scanResult = await this.scanAllKeysEfficiently(store)
      const keysByPattern = this.analyzeKeyPatterns(scanResult.keys)
      const invalidationStats = this.getInvalidationStats()

      // Try to get memory usage if available
      let estimatedMemoryUsage: string | undefined
      try {
        if (store.getClient && typeof store.getClient === 'function') {
          const client = store.getClient()
          if (client?.info) {
            const info = await client.info('memory')
            const memoryMatch = info.match(/used_memory_human:([^\r\n]+)/)
            estimatedMemoryUsage = memoryMatch ? memoryMatch[1] : undefined
          }
        }
      } catch (error) {
        // Ignore memory info errors
      }

      this.logger.debug(
        `Cache stats: ${scanResult.totalScanned} keys scanned, ${scanResult.keys.length} sampled`,
      )

      return {
        totalKeys: scanResult.totalScanned,
        keysByPattern,
        invalidationStats,
        recentInvalidations: this.invalidationHistory.slice(-50), // Last 50 events
        estimatedMemoryUsage,
      }
    } catch (error: any) {
      this.logger.error('Failed to get cache stats:', error.stack)
      return this.getEmptyCacheStats()
    }
  }

  /**
   * Limits memory usage by sampling instead of loading all matching keys
   */
  async getCacheHealthByPattern(
    pattern: string,
    sampleSize = 20,
  ): Promise<{
    matchingKeys: string[]
    totalMatches: number
    sampleData: any[]
    scanCompleted: boolean
  }> {
    try {
      const store = (this.cacheManager as any).store

      if (!store) {
        return this.getEmptyHealthResult()
      }

      const scanResult = await this.scanKeysByPattern(store, pattern, sampleSize)

      // Get sample data from found keys
      const sampleData = await Promise.allSettled(
        scanResult.keys.slice(0, 5).map(async key => ({
          key,
          value: await this.cacheManager.get(key),
        })),
      )

      const validSampleData = sampleData
        .filter(result => result.status === 'fulfilled')
        .map(result => (result as PromiseFulfilledResult<any>).value)

      this.logger.debug(`Pattern health: ${scanResult.keys.length} matches found for ${pattern}`)

      return {
        matchingKeys: scanResult.keys,
        totalMatches: scanResult.totalScanned,
        sampleData: validSampleData,
        scanCompleted: !scanResult.hasMore,
      }
    } catch (error: any) {
      this.logger.error('Failed to get cache health by pattern:', error.stack)
      return this.getEmptyHealthResult()
    }
  }

  /**
   * Prevents memory spikes by processing keys in small batches
   */
  async clearCacheByPattern(
    pattern: string,
    maxKeysToDelete = 1000,
  ): Promise<{
    keysDeleted: number
    deletedKeys: string[]
    scanCompleted: boolean
  }> {
    try {
      const store = (this.cacheManager as any).store

      if (!store) {
        return { keysDeleted: 0, deletedKeys: [], scanCompleted: true }
      }

      const scanResult = await this.scanKeysByPattern(store, pattern, maxKeysToDelete)
      const keysToDelete = scanResult.keys

      if (keysToDelete.length > 0) {
        // Delete in batches to prevent overwhelming the system
        const batchSize = 50
        let deletedCount = 0

        for (let i = 0; i < keysToDelete.length; i += batchSize) {
          const batch = keysToDelete.slice(i, i + batchSize)
          const deletePromises = batch.map(key => this.cacheManager.del(key))
          await Promise.allSettled(deletePromises)
          deletedCount += batch.length
        }

        this.logger.warn(`Manually cleared ${deletedCount} cache keys matching: ${pattern}`)

        return {
          keysDeleted: deletedCount,
          deletedKeys: keysToDelete,
          scanCompleted: !scanResult.hasMore,
        }
      }

      return { keysDeleted: 0, deletedKeys: [], scanCompleted: true }
    } catch (error: any) {
      this.logger.error('Failed to clear cache by pattern:', error.stack)
      return { keysDeleted: 0, deletedKeys: [], scanCompleted: true }
    }
  }

  /**
   * Returns a sample of keys to analyze patterns without memory issues
   */
  private async scanAllKeysEfficiently(store: any, maxSampleSize = 1000): Promise<ScanResult> {
    if (this.supportsRedisScan(store)) {
      return this.scanKeysWithRedis(store, '*', maxSampleSize)
    }

    if (this.supportsStoreKeys(store)) {
      // Fallback to store.keys() but with warnings and limits
      this.logger.warn('Using store.keys() fallback - consider using Redis for better performance')

      try {
        const allKeys = (await store.keys()) as string[]

        // Limit memory usage - don't load more than 10k keys
        if (allKeys.length > 10000) {
          this.logger.warn(
            `Large cache detected (${allKeys.length} keys), sampling for performance`,
          )
          const sampleKeys = this.sampleArray(allKeys.slice(0, 10000), maxSampleSize)
          return {
            keys: sampleKeys,
            totalScanned: allKeys.length,
            hasMore: true,
          }
        }

        // If too many keys, sample them to prevent memory issues
        if (allKeys.length > maxSampleSize) {
          const sampleKeys = this.sampleArray(allKeys, maxSampleSize)
          return {
            keys: sampleKeys,
            totalScanned: allKeys.length,
            hasMore: false,
          }
        }

        return {
          keys: allKeys,
          totalScanned: allKeys.length,
          hasMore: false,
        }
      } catch (error) {
        this.logger.error('Failed to scan cache keys:', error)
        return { keys: [], totalScanned: 0, hasMore: false }
      }
    }

    // No supported method available
    this.logger.warn('No efficient key scanning method available')
    return { keys: [], totalScanned: 0, hasMore: false }
  }

  /**
   */
  private async scanKeysWithRedis(
    store: any,
    pattern: string,
    maxKeys: number,
  ): Promise<ScanResult> {
    const client = store.getClient ? store.getClient() : store
    let cursor = '0'
    let keys: string[] = []
    let totalScanned = 0

    do {
      const result = await client.scan(cursor, 'MATCH', pattern, 'COUNT', this.SCAN_BATCH_SIZE)

      cursor = result[0]
      const batchKeys = (result[1] as string[]) || []

      keys.push(...batchKeys)
      totalScanned += batchKeys.length

      // Stop if we've collected enough keys
      if (keys.length >= maxKeys) {
        keys = keys.slice(0, maxKeys)
        break
      }
    } while (cursor !== '0')

    return {
      keys,
      totalScanned,
      hasMore: cursor !== '0',
    }
  }

  /**
   */
  private async scanKeysByPattern(
    store: any,
    pattern: string,
    maxKeys: number,
  ): Promise<ScanResult> {
    if (this.supportsRedisScan(store)) {
      return this.scanKeysWithRedis(store, pattern, maxKeys)
    }

    if (this.supportsStoreKeys(store)) {
      const allKeys = await store.keys()
      const matchingKeys = allKeys.filter((key: string) => this.matchesPattern(key, pattern))

      return {
        keys: matchingKeys.slice(0, maxKeys),
        totalScanned: matchingKeys.length,
        hasMore: matchingKeys.length > maxKeys,
      }
    }

    return { keys: [], totalScanned: 0, hasMore: false }
  }

  /**
   * Check if store supports Redis SCAN operations
   */
  private supportsRedisScan(store: any): boolean {
    return (
      store &&
      ((store.getClient && typeof store.scan === 'function') ||
        (store.getClient && typeof store.getClient === 'function' && store.getClient()?.scan))
    )
  }

  /**
   * Check if store supports keys() method
   */
  private supportsStoreKeys(store: any): boolean {
    return store && typeof store.keys === 'function'
  }

  /**
   * Sample array to get representative subset
   */
  private sampleArray<T>(array: T[], sampleSize: number): T[] {
    if (array.length <= sampleSize) {
      return array
    }

    const step = Math.floor(array.length / sampleSize)
    const sampled: T[] = []

    for (let i = 0; i < array.length; i += step) {
      sampled.push(array[i])
      if (sampled.length >= sampleSize) break
    }

    return sampled
  }

  /**
   * Get empty cache stats for error cases
   */
  private getEmptyCacheStats(): CacheStats {
    return {
      totalKeys: 0,
      keysByPattern: {},
      invalidationStats: {
        total: 0,
        byEntity: {},
        byOperation: {},
      },
      recentInvalidations: [],
    }
  }

  /**
   * Get empty health result for error cases
   */
  private getEmptyHealthResult() {
    return {
      matchingKeys: [],
      totalMatches: 0,
      sampleData: [],
      scanCompleted: true,
    }
  }

  /**
   * Get cache invalidation statistics
   */
  private getInvalidationStats(): CacheStats['invalidationStats'] {
    const stats = {
      total: this.invalidationHistory.length,
      byEntity: {} as Record<string, number>,
      byOperation: {} as Record<string, number>,
    }

    for (const event of this.invalidationHistory) {
      stats.byEntity[event.entityName] = (stats.byEntity[event.entityName] || 0) + 1
      stats.byOperation[event.operation] = (stats.byOperation[event.operation] || 0) + 1
    }

    return stats
  }

  /**
   * Analyze key patterns to understand cache structure
   */
  private analyzeKeyPatterns(keys: string[]): Record<string, number> {
    const patterns: Record<string, number> = {}

    for (const key of keys) {
      // Extract patterns from keys
      const pathParts = key.split('/')
      if (pathParts.length > 1) {
        const pattern = `/${pathParts[1]}/*` // e.g., /orders/*
        patterns[pattern] = (patterns[pattern] || 0) + 1
      }

      // Also track by entity type
      const entityMatch = key.match(/\/([\w-]+)/)
      if (entityMatch) {
        const entityPattern = `${entityMatch[1]}/*`
        patterns[entityPattern] = (patterns[entityPattern] || 0) + 1
      }
    }

    return patterns
  }

  /**
   * Check if a key matches a pattern
   */
  private matchesPattern(key: string, pattern: string): boolean {
    const regexPattern = pattern
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.')
      .replace(/\./g, '\\.')
      .replace(/\\\.\*/g, '.*')
      .replace(/\\\./g, '.')

    const regex = new RegExp(`^${regexPattern}$`)
    return regex.test(key)
  }

  /**
   * Get recent cache activity summary
   */
  getRecentActivity(limit = 20): CacheInvalidationEvent[] {
    return this.invalidationHistory.slice(-limit)
  }

  /**
   * Get invalidation frequency by entity
   */
  getInvalidationFrequency(): Record<string, { count: number; lastInvalidation: Date }> {
    const frequency: Record<string, { count: number; lastInvalidation: Date }> = {}

    for (const event of this.invalidationHistory) {
      if (!frequency[event.entityName]) {
        frequency[event.entityName] = { count: 0, lastInvalidation: event.timestamp }
      }
      frequency[event.entityName].count++
      if (event.timestamp > frequency[event.entityName].lastInvalidation) {
        frequency[event.entityName].lastInvalidation = event.timestamp
      }
    }

    return frequency
  }
}

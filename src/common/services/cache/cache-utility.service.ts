import { CACHE_MANAGER } from '@nestjs/cache-manager'
import { Inject, Injectable, Logger } from '@nestjs/common'
import type { Cache } from 'cache-manager'

@Injectable()
export class CacheUtilityService {
  private readonly logger = new Logger(CacheUtilityService.name)

  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) { }

  /**
   * Delete cache keys by exact match
   */
  async deleteExactKeys(keys: string[], context?: string): Promise<number> {
    let deletedCount = 0

    for (const key of keys) {
      try {
        await this.cacheManager.del(key)
        deletedCount++
      } catch (error: any) {
        this.logger.warn(
          `Failed to delete cache key '${key}': ${error?.message || 'Unknown error'}`,
        )
      }
    }

    return deletedCount
  }

  /**
   * Delete cache keys by pattern matching
   */
  async deleteKeysByPattern(patterns: string[], context?: string): Promise<number> {
    let totalDeleted = 0

    for (const pattern of patterns) {
      try {
        const deleted = await this.deleteKeysByPatternSingle(pattern)
        totalDeleted += deleted
      } catch (error: any) {
        this.logger.warn(
          `Failed to delete keys by pattern '${pattern}': ${error?.message || 'Unknown error'}`,
        )
      }
    }

    return totalDeleted
  }

  /**
   * Delete cache keys by a single pattern
   */
  private async deleteKeysByPatternSingle(pattern: string): Promise<number> {
    const store = (this.cacheManager as any).store

    if (!store) {
      this.logger.warn('Cannot access cache store for pattern deletion')
      return 0
    }

    // Try different approaches based on store capabilities
    return await this.tryPatternDeletion(store, pattern)
  }

  /**
   * Try different pattern deletion approaches based on store capabilities
   */
  private async tryPatternDeletion(store: any, pattern: string): Promise<number> {
    // Method 1: Try Redis SCAN (most efficient for Redis)
    if (typeof store.scan === 'function') {
      return await this.deleteUsingRedisScan(store, pattern)
    }

    // Method 2: Try store.keys() method
    if (typeof store.keys === 'function') {
      return await this.deleteUsingStoreKeys(store, pattern)
    }

    // Method 3: Try store.delPattern() method
    if (typeof store.delPattern === 'function') {
      await store.delPattern(pattern)
      return 1 // Unknown count
    }

    // Method 4: Fallback to common patterns
    return await this.deleteCommonPatterns(pattern)
  }

  /**
   * Delete using Redis SCAN command (most efficient for Redis)
   */
  private async deleteUsingRedisScan(store: any, pattern: string): Promise<number> {
    let cursor = '0'
    let totalDeleted = 0

    do {
      const result = await store.scan(cursor, 'MATCH', pattern, 'COUNT', 100)
      cursor = result[0]
      const keys = result[1] || []

      for (const key of keys) {
        await this.cacheManager.del(key)
        totalDeleted++
      }
    } while (cursor !== '0')

    return totalDeleted
  }

  /**
   * Delete using store.keys() method
   */
  private async deleteUsingStoreKeys(store: any, pattern: string): Promise<number> {
    const allKeys = await store.keys()
    let deletedCount = 0

    // Convert pattern to regex if it contains wildcards
    const regex = this.patternToRegex(pattern)

    for (const key of allKeys) {
      if (regex.test(key)) {
        await this.cacheManager.del(key)
        deletedCount++
      }
    }

    return deletedCount
  }

  /**
   * Fallback: Delete common query patterns
   */
  private async deleteCommonPatterns(basePattern: string): Promise<number> {
    const commonQueries = this.generateCommonQueries(basePattern)
    let deletedCount = 0

    for (const query of commonQueries) {
      try {
        await this.cacheManager.del(query)
        deletedCount++
      } catch (error) {
        // Ignore errors for non-existent keys
      }
    }

    return deletedCount
  }

  /**
   * Generate common query patterns for a base pattern
   */
  private generateCommonQueries(basePattern: string): string[] {
    const queries: string[] = []

    // Add the base pattern itself
    queries.push(basePattern)

    // If it's a URL pattern, add common pagination patterns
    if (basePattern.startsWith('/')) {
      const paginationLimits = [10, 20, 50, 100]
      const pages = [1, 2, 3, 4, 5]

      for (const limit of paginationLimits) {
        for (const page of pages) {
          queries.push(`${basePattern}?page=${page}&limit=${limit}`)
        }
      }

      // Add common query variations
      queries.push(`${basePattern}?`)
      queries.push(`${basePattern}?lang=en`)
      queries.push(`${basePattern}?lang=ar`)
    }

    return queries
  }

  /**
   * Convert glob pattern to regex
   */
  private patternToRegex(pattern: string): RegExp {
    // Escape special regex characters except * and ?
    const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&')

    // Convert glob wildcards to regex
    const regexPattern = escaped
      .replace(/\*/g, '.*') // * matches any characters
      .replace(/\?/g, '.') // ? matches single character

    return new RegExp(`^${regexPattern}$`)
  }

  /**
   * Check if cache store has specific capabilities
   */
  async checkStoreCapabilities(): Promise<{
    hasKeys: boolean
    hasScan: boolean
    hasDelPattern: boolean
  }> {
    const store = (this.cacheManager as any).store

    return {
      hasKeys: store && typeof store.keys === 'function',
      hasScan: store && typeof store.scan === 'function',
      hasDelPattern: store && typeof store.delPattern === 'function',
    }
  }

  /**
   * Get cache manager instance (for direct access when needed)
   */
  getCacheManager(): Cache {
    return this.cacheManager
  }
} 
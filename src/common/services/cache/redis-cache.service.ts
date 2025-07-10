import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { BatchCacheItem, CacheMetrics } from '../../interfaces/cacheService.interfaces'

@Injectable()
export class RedisCacheService {
    private readonly logger = new Logger(RedisCacheService.name)
    private metrics: CacheMetrics = {
        hits: 0,
        misses: 0,
        errors: 0,
        sets: 0,
        deletes: 0,
        serialization_time: 0,
        deserialization_time: 0,
    }

    constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) { }

    async set(key: string, value: any, ttl?: number): Promise<void> {
        try {
            await this.cacheManager.set(key, value, ttl)
            this.metrics.sets++
            this.logger.debug(`Cache SET: ${key} (TTL: ${ttl || 'default'})`)
        } catch (error) {
            this.metrics.errors++
            this.logger.error(`Cache SET failed for key ${key}:`, error)
            throw error
        }
    }

    async get<T>(key: string): Promise<T | undefined> {
        try {
            const value = await this.cacheManager.get<T>(key)
            if (value !== undefined) {
                this.metrics.hits++
                this.logger.debug(`Cache HIT: ${key}`)
                return value
            } else {
                this.metrics.misses++
                this.logger.debug(`Cache MISS: ${key}`)
                return undefined
            }
        } catch (error) {
            this.metrics.errors++
            this.logger.error(`Cache GET failed for key ${key}:`, error)
            return undefined
        }
    }

    async del(key: string): Promise<void> {
        try {
            await this.cacheManager.del(key)
            this.metrics.deletes++
            this.logger.debug(`Cache DEL: ${key}`)
        } catch (error) {
            this.metrics.errors++
            this.logger.error(`Cache DEL failed for key ${key}:`, error)
        }
    }

    async setBatch(items: BatchCacheItem[]): Promise<void> {
        if (items.length === 0) return

        const client = (this.cacheManager.store as any).getClient?.()

        if (client?.multi) {
            const serializationStart = Date.now()
            const pipeline = client.multi()

            const serializedItems: { key: string; serializedValue: string; ttl: number }[] = []

            for (const item of items) {
                try {
                    const ttl = item.ttl ?? 3600
                    const serializedValue = this.efficientSerialize(item.value)
                    serializedItems.push({ key: item.key, serializedValue, ttl })
                } catch (error) {
                    this.logger.warn(`Failed to serialize value for key ${item.key}:`, error)
                    continue
                }
            }

            this.metrics.serialization_time += Date.now() - serializationStart

            // Add all operations to pipeline
            for (const item of serializedItems) {
                // Convert milliseconds to seconds for Redis setEx command
                const ttlInSeconds = Math.ceil(item.ttl / 1000)
                pipeline.setEx(item.key, ttlInSeconds, item.serializedValue)
            }

            await pipeline.exec()
            this.metrics.sets += serializedItems.length
            this.logger.debug(`Cache BATCH SET via pipeline: ${serializedItems.length} items`)
        } else {
            const promises = items.map(item => this.set(item.key, item.value, item.ttl))
            await Promise.all(promises)
            this.metrics.sets += items.length
            this.logger.debug(`Cache BATCH SET via Promise.all: ${items.length} items`)
        }
    }

    async getBatch<T>(keys: string[]): Promise<Map<string, T>> {
        if (keys.length === 0) return new Map()

        const client = (this.cacheManager.store as any).getClient?.()
        const resultMap = new Map<string, T>()

        if (client?.multi) {
            const pipeline = client.multi()
            keys.forEach(key => pipeline.get(key))
            const responses = await pipeline.exec()

            const deserializationStart = Date.now()

            responses?.forEach((response: any, i: number) => {
                if (response && response[1] !== null && response[1] !== undefined) {
                    try {
                        const value = this.efficientDeserialize<T>(response[1])
                        if (value !== undefined) {
                            resultMap.set(keys[i], value)
                            this.metrics.hits++
                        }
                    } catch (err) {
                        this.logger.warn(`Failed to deserialize value for key ${keys[i]}`)
                        this.metrics.errors++
                    }
                } else {
                    this.metrics.misses++
                }
            })

            this.metrics.deserialization_time += Date.now() - deserializationStart
            this.logger.debug(`Cache BATCH GET via pipeline: ${keys.length} keys, ${resultMap.size} hits`)
        } else {
            const promises = keys.map(key => this.get<T>(key))
            const results = await Promise.all(promises)

            keys.forEach((key, index) => {
                const value = results[index]
                if (value !== undefined) {
                    resultMap.set(key, value)
                }
            })

            this.logger.debug(
                `Cache BATCH GET via Promise.all: ${keys.length} keys, ${resultMap.size} hits`,
            )
        }

        return resultMap
    }

    /**
     * Optimized serialization method that handles different data types efficiently
     * Avoids unnecessary JSON operations for simple types
     */
    private efficientSerialize(value: any): string {
        if (value === null || value === undefined) {
            return JSON.stringify(value)
        }

        if (typeof value === 'string') {
            return `s:${value}`
        }

        if (typeof value === 'number') {
            return `n:${value}`
        }

        if (typeof value === 'boolean') {
            return `b:${value}`
        }

        try {
            return `j:${JSON.stringify(value)}`
        } catch (error) {
            this.logger.warn('Failed to serialize complex object:', error)
            return 'j:null'
        }
    }

    private efficientDeserialize<T>(serializedValue: string): T | undefined {
        if (!serializedValue) return undefined

        try {
            if (serializedValue.startsWith('s:')) {
                return serializedValue.substring(2) as T
            }

            if (serializedValue.startsWith('n:')) {
                return Number(serializedValue.substring(2)) as T
            }

            if (serializedValue.startsWith('b:')) {
                return (serializedValue.substring(2) === 'true') as T
            }

            if (serializedValue.startsWith('j:')) {
                return JSON.parse(serializedValue.substring(2)) as T
            }

            return JSON.parse(serializedValue) as T
        } catch (error) {
            this.logger.warn('Failed to deserialize value:', error)
            return undefined
        }
    }

    async getOrSet<T>(key: string, factory: () => Promise<T>, ttl?: number): Promise<T> {
        let value = await this.get<T>(key)

        if (value === undefined) {
            // Cache miss - generate value and cache it
            value = await factory()
            if (value !== undefined) {
                await this.set(key, value, ttl)
            }
        }

        return value
    }

    async invalidatePattern(pattern: string): Promise<number> {
        try {
            const client = (this.cacheManager.store as any).getClient?.()

            if (client?.scan) {
                // Use SCAN for better performance on large datasets
                let cursor = '0'
                let deletedCount = 0
                const batchSize = 100
                const maxScans = 1000 // Prevent infinite scans

                let scanCount = 0
                do {
                    const result = await client.scan(cursor, 'MATCH', pattern, 'COUNT', batchSize)
                    cursor = result[0]
                    const keys = result[1]

                    if (keys.length > 0) {
                        // Delete keys in batches using pipeline
                        const pipeline = client.multi()
                        keys.forEach((key: string) => pipeline.del(key))
                        await pipeline.exec()
                        deletedCount += keys.length
                    }

                    scanCount++
                    if (scanCount >= maxScans) {
                        this.logger.warn(`Cache scan limit reached (${maxScans}) for pattern: ${pattern}`)
                        break
                    }
                } while (cursor !== '0')

                this.logger.debug(`Cache INVALIDATE PATTERN: ${pattern} (${deletedCount} keys) via SCAN`)
                return deletedCount
            } else {
                // Fallback to the original method
                const keys = await this.cacheManager.store.keys(pattern)
                if (keys.length === 0) {
                    return 0
                }

                const batchSize = 100
                let deletedCount = 0

                for (let i = 0; i < keys.length; i += batchSize) {
                    const batch = keys.slice(i, i + batchSize)
                    await Promise.all(batch.map(key => this.del(key)))
                    deletedCount += batch.length
                }

                this.logger.debug(
                    `Cache INVALIDATE PATTERN: ${pattern} (${deletedCount} keys) via fallback`,
                )
                return deletedCount
            }
        } catch (error) {
            this.metrics.errors++
            this.logger.error(`Cache invalidation failed for pattern ${pattern}:`, error)
            return 0
        }
    }

    async warmCache<T>(
        warmingConfig: Array<{
            key: string
            factory: () => Promise<T>
            ttl?: number
        }>,
    ): Promise<void> {
        const warmingPromises = warmingConfig.map(async config => {
            try {
                const existingValue = await this.get(config.key)
                if (existingValue === undefined) {
                    const value = await config.factory()
                    if (value !== undefined) {
                        await this.set(config.key, value, config.ttl)
                    }
                }
            } catch (error) {
                this.logger.warn(`Cache warming failed for key ${config.key}:`, error)
            }
        })

        await Promise.all(warmingPromises)
        this.logger.log(`Cache warmed with ${warmingConfig.length} items`)
    }

    async clearCache(cacheKeys: string[]): Promise<void> {
        try {
            if (cacheKeys.length === 0) return

            const client = (this.cacheManager.store as any).getClient?.()

            if (client?.multi) {
                // Use pipeline for efficient bulk deletion
                const pipeline = client.multi()
                cacheKeys.forEach(key => pipeline.del(key))
                await pipeline.exec()
                this.logger.debug(`Cache CLEAR: ${cacheKeys.length} keys via pipeline`)
            } else {
                // Fallback to parallel operations
                await Promise.all(cacheKeys.map(key => this.del(key)))
                this.logger.debug(`Cache CLEAR: ${cacheKeys.length} keys via parallel`)
            }
        } catch (error) {
            this.metrics.errors++
            this.logger.error('Cache clear failed:', error)
        }
    }

    async reset(): Promise<void> {
        try {
            await this.cacheManager.reset()
            this.logger.log('Cache reset completed')
        } catch (error) {
            this.metrics.errors++
            this.logger.error('Cache reset failed:', error)
        }
    }

    getMetrics(): CacheMetrics & { hitRate: number } {
        const totalRequests = this.metrics.hits + this.metrics.misses
        const hitRate = totalRequests > 0 ? (this.metrics.hits / totalRequests) * 100 : 0

        return {
            ...this.metrics,
            hitRate: Math.round(hitRate * 100) / 100,
        }
    }

    resetMetrics(): void {
        this.metrics = {
            hits: 0,
            misses: 0,
            errors: 0,
            sets: 0,
            deletes: 0,
            serialization_time: 0,
            deserialization_time: 0,
        }
        this.logger.log('Cache metrics reset')
    }

    async healthCheck(): Promise<boolean> {
        try {
            const testKey = 'health-check-' + Date.now()
            const testValue = 'ok'

            await this.set(testKey, testValue, 10) // 10 seconds TTL
            const retrievedValue = await this.get(testKey)
            await this.del(testKey)

            return retrievedValue === testValue
        } catch (error) {
            this.logger.error('Cache health check failed:', error)
            return false
        }
    }

    async getCacheInfo(): Promise<{ keyCount: number; memoryUsage?: string }> {
        try {
            const client = (this.cacheManager.store as any).getClient?.()

            if (client?.dbSize && client?.info) {
                const keyCount = await client.dbSize()
                const info = await client.info('memory')
                const memoryMatch = info.match(/used_memory_human:([^\r\n]+)/)
                const memoryUsage = memoryMatch ? memoryMatch[1] : undefined

                return { keyCount, memoryUsage }
            }

            return { keyCount: 0 }
        } catch (error) {
            this.logger.error('Failed to get cache info:', error)
            return { keyCount: 0 }
        }
    }

    async getKeys(pattern: string): Promise<string[]> {
        try {
            const client = (this.cacheManager.store as any).getClient?.()

            if (client?.scan) {
                // Use SCAN for better performance on large datasets
                let cursor = '0'
                const keys: string[] = []
                const batchSize = 100
                const maxScans = 1000 // Prevent infinite scans

                let scanCount = 0
                do {
                    const result = await client.scan(cursor, 'MATCH', pattern, 'COUNT', batchSize)
                    cursor = result[0]
                    const batchKeys = result[1]
                    keys.push(...batchKeys)

                    scanCount++
                    if (scanCount >= maxScans) {
                        this.logger.warn(`Cache scan limit reached (${maxScans}) for pattern: ${pattern}`)
                        break
                    }
                } while (cursor !== '0')

                return keys
            } else {
                // Fallback to the original method
                const keys = await this.cacheManager.store.keys(pattern)
                return keys || []
            }
        } catch (error) {
            this.logger.error(`Failed to get keys for pattern ${pattern}:`, error)
            return []
        }
    }
}

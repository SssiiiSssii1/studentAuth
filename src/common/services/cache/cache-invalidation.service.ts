import { Injectable, Logger, Optional } from '@nestjs/common'
import { BaseEntity } from 'typeorm'
import {
  CacheInvalidationStrategy,
  CacheOperation,
  EntityCacheConfig,
} from '../../interfaces/cache-invalidation.interface'
import { CacheMonitoringService } from './cache-monitoring.service'
import { CacheUtilityService } from './cache-utility.service'

@Injectable()
export class CacheInvalidationService {
  private readonly logger = new Logger(CacheInvalidationService.name)
  private readonly strategies = new Map<string, CacheInvalidationStrategy>()
  private readonly config: EntityCacheConfig = {}

  constructor(
    private readonly cacheUtility: CacheUtilityService,
    @Optional() private readonly monitoringService?: CacheMonitoringService,
  ) { }

  /**
   * Register a cache invalidation strategy for an entity
   */
  registerStrategy<T extends BaseEntity>(
    entityName: string,
    strategy: CacheInvalidationStrategy<T>,
    config?: Partial<EntityCacheConfig[string]>,
  ): void {
    this.strategies.set(entityName, strategy)
    this.config[entityName] = {
      enabled: true,
      async: true,
      patterns: [],
      ...config,
    }
  }

  /**
   * Invalidate cache for an entity operation
   */
  async invalidateEntity<T extends BaseEntity>(
    entity: T,
    operation: CacheOperation,
    entityName?: string,
  ): Promise<void> {
    const actualEntityName = entityName || entity.constructor.name
    const config = this.config[actualEntityName]

    if (!config?.enabled) {
      return
    }

    if (config.async) {
      // Run invalidation asynchronously to avoid blocking
      setImmediate(() => this.performInvalidation(entity, operation, actualEntityName))
    } else {
      await this.performInvalidation(entity, operation, actualEntityName)
    }
  }

  /**
   * Perform the actual cache invalidation
   */
  private async performInvalidation<T extends BaseEntity>(
    entity: T,
    operation: CacheOperation,
    entityName: string,
  ): Promise<void> {
    try {
      const strategy = this.strategies.get(entityName)
      if (!strategy) {
        this.logger.warn(`No cache invalidation strategy found for ${entityName}`)
        return
      }

      // Get cache keys to invalidate
      const cacheKeys = strategy.getCacheKeys(entity, operation)
      const relatedKeys = strategy.getRelatedCacheKeys?.(entity, operation) || []
      const allKeys = [...cacheKeys, ...relatedKeys]

      if (allKeys.length === 0) {
        return
      }

      // Invalidate cache using utility service
      const deletedCount = await this.cacheUtility.deleteKeysByPattern(
        allKeys,
        `${entityName} ${operation}`
      )

      // Record invalidation for monitoring
      if (deletedCount > 0) {
        this.monitoringService?.recordInvalidation(
          entityName,
          operation,
          deletedCount,
          allKeys,
        )
      }
    } catch (error: any) {
      this.logger.error(
        `Failed to invalidate cache for ${entityName} ${operation}:`,
        error.message,
      )
    }
  }

  // Removed findMatchingKeys and matchesPattern methods
  // These are now handled by CacheUtilityService

  /**
   * Manually invalidate cache by patterns
   */
  async invalidateByPatterns(patterns: string[]): Promise<void> {
    await this.cacheUtility.deleteKeysByPattern(patterns, 'manual invalidation')
  }

  /**
   * Get registered entities
   */
  getRegisteredEntities(): string[] {
    return Array.from(this.strategies.keys())
  }

  /**
   * Check if an entity has cache invalidation enabled
   */
  isEnabled(entityName: string): boolean {
    return this.config[entityName]?.enabled ?? false
  }
} 
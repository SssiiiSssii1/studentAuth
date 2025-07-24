import { AbstractEntity } from '../abstract/abstract-entity'

export interface CacheInvalidationStrategy<T extends AbstractEntity = AbstractEntity> {
  /**
   * Get cache key patterns to invalidate for a specific entity
   * @param entity The entity that was modified
   * @param operation The operation that was performed
   */
  getCacheKeys(entity: T, operation?: CacheOperation): string[]

  /**
   * Get additional cache patterns to invalidate (e.g., related entities)
   * @param entity The entity that was modified
   * @param operation The operation that was performed
   */
  getRelatedCacheKeys?(entity: T, operation?: CacheOperation): string[]
}

export enum CacheOperation {
  INSERT = 'insert',
  UPDATE = 'update',
  DELETE = 'delete',
  SOFT_DELETE = 'soft-delete',
}

export interface CacheInvalidationConfig {
  enabled: boolean
  async: boolean
  patterns: string[]
  relatedPatterns?: string[]
}

export interface EntityCacheConfig {
  [entityName: string]: CacheInvalidationConfig
} 
export interface CacheMetrics {
  hits: number
  misses: number
  errors: number
  sets: number
  deletes: number
  serialization_time: number
  deserialization_time: number
}

export interface BatchCacheItem {
  key: string
  value: any
  ttl?: number
}
export interface CacheStats {
  totalKeys: number
  keysByPattern: Record<string, number>
  invalidationStats: {
    total: number
    byEntity: Record<string, number>
    byOperation: Record<string, number>
  }
  recentInvalidations: CacheInvalidationEvent[]
  estimatedMemoryUsage?: string
}

export interface CacheInvalidationEvent {
  timestamp: Date
  entityName: string
  operation: string
  keysInvalidated: number
  patterns: string[]
}

export interface ScanResult {
  keys: string[]
  totalScanned: number
  hasMore: boolean
}
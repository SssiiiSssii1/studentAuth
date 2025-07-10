import { SetMetadata } from '@nestjs/common'

export const CACHE_KEY_METADATA = 'cache_module:cache_key'
export const CACHE_TTL_METADATA = 'cache_module:cache_ttl'

export const CacheKey = (key: string) => SetMetadata(CACHE_KEY_METADATA, key)

export const CacheTTL = (ttlInSeconds: number) =>
  SetMetadata(CACHE_TTL_METADATA, ttlInSeconds)

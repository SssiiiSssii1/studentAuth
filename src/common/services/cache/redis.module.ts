import { Global, Module } from '@nestjs/common'
import { RedisCacheService } from './redis-cache.service'
import { RedisClientEventListener } from './redis.service'

@Global()
@Module({
    providers: [RedisCacheService, RedisClientEventListener],
    exports: [RedisCacheService, RedisClientEventListener],
})
export class RedisModule { } 
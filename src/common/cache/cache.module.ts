import { CacheModule } from '@nestjs/cache-manager'
import { Global, Module } from '@nestjs/common'
import { redisStore } from 'cache-manager-redis-yet'
import type { RedisClientOptions } from 'redis'
import { ConfigModule } from '../config/config.module'
import { CustomConfigService } from '../config/config.service'

const cacheModule = CacheModule.registerAsync<RedisClientOptions>({
    imports: [ConfigModule],
    useFactory: (configService: CustomConfigService) => ({
        url: configService.getRedisUrl(),
        connectTimeout: false,
        store: redisStore,
    }),
    inject: [CustomConfigService],
})

@Global()
@Module({
    imports: [cacheModule],
    exports: [cacheModule],
})
export class GlobalCacheModule { }

export default cacheModule

import { CacheModule } from '@nestjs/cache-manager'
import { Global, Module } from '@nestjs/common'
import { redisStore } from 'cache-manager-redis-yet'
import type { RedisClientOptions } from 'redis'
import { ConfigModule } from '../config/config.module'
import { CustomConfigService } from '../config/config.service'

const cacheModule = CacheModule.registerAsync<RedisClientOptions>({
    imports: [ConfigModule],
    useFactory: async (configService: CustomConfigService) => {
        const url = configService.getRedisUrl()

        // const isLocal = url.includes('localhost') || url.includes('127.0.0.1') || url.includes('0.0.0.0')

        // const store = await redisStore({
        //     url,
        //     ...(isLocal
        //         ? {}
        //         : {
        //             socket: {
        //                 tls: true,
        //                 rejectUnauthorized: false,
        //             },
        //         }),
        // })

        const store = await redisStore({ url })

        return {
            store,
        }
    },
    inject: [CustomConfigService],
})

@Global()
@Module({
    imports: [cacheModule],
    exports: [cacheModule],
})
export class GlobalCacheModule { }

export default cacheModule

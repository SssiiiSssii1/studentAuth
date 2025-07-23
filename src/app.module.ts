import { Module } from '@nestjs/common'
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core'
import { GlobalCacheModule } from './common/cache/cache.module'
import { ConfigModule } from './common/config/config.module'
import { CustomConfigService } from './common/config/config.service'
import { GlobalExceptionFilter } from './common/filters/http-exception-filter'
import { CustomCacheInterceptor } from './common/interceptors/cache.interceptor'
import { RedisModule } from './common/services/cache/redis.module'
import { DiscordNotificationService } from './common/services/discord-notification.service'
import { DatabaseModule } from './database/db.module'
import { AdminModule } from './modules/admin/admin.module'
import { AuthModule } from './modules/auth/auth.module'
import { RefreshTokenModule } from './modules/refresh-token/refreshToken.module'

@Module({
  imports: [ConfigModule, DatabaseModule, GlobalCacheModule, RedisModule, AdminModule, AuthModule, RefreshTokenModule],
  providers: [
    CustomConfigService,
    DiscordNotificationService,
    {
      provide: APP_INTERCEPTOR,
      useClass: CustomCacheInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule { }

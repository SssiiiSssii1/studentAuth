import { Global, Module } from '@nestjs/common'
import { RedisCacheService } from './redis-cache.service'
import { RedisClientEventListener } from './redis.service'
import { CacheUtilityService } from './cache-utility.service'
import { CacheInvalidationService } from './cache-invalidation.service'
import { CacheTaskQueueService } from './task-queue.service'
import { CacheStrategyRegistryService } from './cache-strategy-registry.service'
import {
    ProgramCacheStrategy,
    SessionCacheStrategy,
    ScheduledProgramCacheStrategy,
    ScheduledSessionCacheStrategy,
    SessionMaterialCacheStrategy,
    AnnouncementCacheStrategy,
    TagCacheStrategy,
    InstructorCacheStrategy,
    UploadCacheStrategy,
} from './strategies'

@Global()
@Module({
    providers: [
        RedisCacheService,
        RedisClientEventListener,
        CacheUtilityService,
        CacheInvalidationService,
        CacheTaskQueueService,
        CacheStrategyRegistryService,
        // Cache strategies
        ProgramCacheStrategy,
        SessionCacheStrategy,
        ScheduledProgramCacheStrategy,
        ScheduledSessionCacheStrategy,
        SessionMaterialCacheStrategy,
        AnnouncementCacheStrategy,
        TagCacheStrategy,
        InstructorCacheStrategy,
        UploadCacheStrategy,
    ],
    exports: [
        RedisCacheService,
        RedisClientEventListener,
        CacheUtilityService,
        CacheInvalidationService,
        CacheTaskQueueService,
        CacheStrategyRegistryService,
    ],
})
export class RedisModule { } 
import { Injectable, OnModuleInit, Logger } from '@nestjs/common'
import { CacheInvalidationService } from './cache-invalidation.service'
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

@Injectable()
export class CacheStrategyRegistryService implements OnModuleInit {
  private readonly logger = new Logger(CacheStrategyRegistryService.name)

  constructor(
    private readonly cacheInvalidationService: CacheInvalidationService,
    private readonly programCacheStrategy: ProgramCacheStrategy,
    private readonly sessionCacheStrategy: SessionCacheStrategy,
    private readonly scheduledProgramCacheStrategy: ScheduledProgramCacheStrategy,
    private readonly scheduledSessionCacheStrategy: ScheduledSessionCacheStrategy,
    private readonly sessionMaterialCacheStrategy: SessionMaterialCacheStrategy,
    private readonly announcementCacheStrategy: AnnouncementCacheStrategy,
    private readonly tagCacheStrategy: TagCacheStrategy,
    private readonly instructorCacheStrategy: InstructorCacheStrategy,
    private readonly uploadCacheStrategy: UploadCacheStrategy,
  ) { }

  async onModuleInit(): Promise<void> {
    await this.registerAllStrategies()
    this.logger.log('All cache invalidation strategies registered successfully')
  }

  private async registerAllStrategies(): Promise<void> {
    // Register strategy for each entity type
    this.cacheInvalidationService.registerStrategy(
      'ProgramEntity',
      this.programCacheStrategy,
      { enabled: true, async: true }
    )

    this.cacheInvalidationService.registerStrategy(
      'SessionEntity',
      this.sessionCacheStrategy,
      { enabled: true, async: true }
    )

    this.cacheInvalidationService.registerStrategy(
      'ScheduledProgramEntity',
      this.scheduledProgramCacheStrategy,
      { enabled: true, async: true }
    )

    this.cacheInvalidationService.registerStrategy(
      'ScheduledSessionEntity',
      this.scheduledSessionCacheStrategy,
      { enabled: true, async: true }
    )

    this.cacheInvalidationService.registerStrategy(
      'SessionMaterialEntity',
      this.sessionMaterialCacheStrategy,
      { enabled: true, async: true }
    )

    this.cacheInvalidationService.registerStrategy(
      'AnnouncementEntity',
      this.announcementCacheStrategy,
      { enabled: true, async: true }
    )

    this.cacheInvalidationService.registerStrategy(
      'TagEntity',
      this.tagCacheStrategy,
      { enabled: true, async: true }
    )

    this.cacheInvalidationService.registerStrategy(
      'ManagementEntity',
      this.instructorCacheStrategy,
      { enabled: true, async: true }
    )

    this.cacheInvalidationService.registerStrategy(
      'UploadEntity',
      this.uploadCacheStrategy,
      { enabled: true, async: true }
    )

    this.logger.debug('Registered cache strategies for all entities')
  }


} 
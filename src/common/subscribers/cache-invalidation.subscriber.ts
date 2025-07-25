import { Logger } from '@nestjs/common'
import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  SoftRemoveEvent,
  UpdateEvent,
} from 'typeorm'
import { CacheOperation } from '../interfaces/cache-invalidation.interface'

@EventSubscriber()
export class CacheInvalidationSubscriber implements EntitySubscriberInterface {
  private readonly logger = new Logger(CacheInvalidationSubscriber.name)
  private static taskQueueService: any = null // Will be injected by the module

  /**
   * Called after entity insertion
   */
  async afterInsert(event: InsertEvent<any>): Promise<void> {
    await this.queueCacheInvalidation(
      event.entity,
      CacheOperation.INSERT,
      event.metadata.name,
    )
  }

  /**
   * Called after entity update
   */
  async afterUpdate(event: UpdateEvent<any>): Promise<void> {
    await this.queueCacheInvalidation(
      event.entity,
      CacheOperation.UPDATE,
      event.metadata.name,
    )
  }

  /**
   * Called after entity removal
   */
  async afterRemove(event: RemoveEvent<any>): Promise<void> {
    await this.queueCacheInvalidation(
      event.entity,
      CacheOperation.DELETE,
      event.metadata.name,
    )
  }

  /**
   * Called after entity soft removal
   */
  async afterSoftRemove(event: SoftRemoveEvent<any>): Promise<void> {
    await this.queueCacheInvalidation(
      event.entity,
      CacheOperation.SOFT_DELETE,
      event.metadata.name,
    )
  }

  /**
   * Set the task queue service (called by the module)
   */
  static setTaskQueueService(service: any): void {
    CacheInvalidationSubscriber.taskQueueService = service
  }

  /**
   * Queue cache invalidation task
   */
  private async queueCacheInvalidation(
    entity: any,
    operation: CacheOperation,
    entityName: string,
  ): Promise<void> {
    try {
      if (!entity || !entity.id) {
        this.logger.warn(`Skipping cache invalidation: entity or ID missing for ${entityName}`)
        return
      }

      if (!CacheInvalidationSubscriber.taskQueueService) {
        this.logger.warn(`Task queue service not available for ${entityName} invalidation`)
        return
      }

      const entityId = entity.id
      this.logger.debug(`Queuing cache invalidation: ${entityName}#${entityId} (${operation})`)

      await CacheInvalidationSubscriber.taskQueueService.addTask(entityName, entityId, operation, entity)
    } catch (error: any) {
      this.logger.error(
        `Failed to queue cache invalidation for ${entityName}:`,
        error.message,
      )
      // Don't throw - we don't want cache invalidation failures to break the actual operation
    }
  }
} 
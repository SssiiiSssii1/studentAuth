import { Injectable, Logger, OnModuleDestroy, OnModuleInit, Inject, forwardRef } from '@nestjs/common'
import { CacheInvalidationService } from './cache-invalidation.service'

export interface CacheInvalidationTask {
  id: string
  entityName: string
  entityId: string
  operation: string
  entity: any
  timestamp: Date
  retries: number
  maxRetries: number
}

@Injectable()
export class CacheTaskQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheTaskQueueService.name)
  private readonly queue: CacheInvalidationTask[] = []
  private readonly processing = new Set<string>()
  private processingInterval: NodeJS.Timeout | null = null
  private isShuttingDown = false

  private readonly config = {
    processingIntervalMs: 100,
    maxRetries: 3,
    retryDelayMs: 1000,
    maxQueueSize: 10000,
    batchSize: 50,
  }

  constructor(
    @Inject(forwardRef(() => CacheInvalidationService))
    private readonly cacheInvalidationService: CacheInvalidationService,
  ) { }

  onModuleInit() {
    this.startProcessing()
    this.logger.log('Cache task queue service started')
  }

  onModuleDestroy() {
    this.stopProcessing()
    this.logger.log('Cache task queue service stopped')
  }

  /**
   * Add a cache invalidation task to the queue
   */
  async addTask(
    entityName: string,
    entityId: string,
    operation: string,
    entity: any,
  ): Promise<void> {
    if (this.isShuttingDown) {
      this.logger.warn('Cannot add task - service is shutting down')
      return
    }

    // Prevent queue overflow
    if (this.queue.length >= this.config.maxQueueSize) {
      this.logger.warn(`Queue full (${this.config.maxQueueSize}), dropping oldest task`)
      this.queue.shift()
    }

    const task: CacheInvalidationTask = {
      id: `${entityName}-${entityId}-${operation}-${Date.now()}`,
      entityName,
      entityId,
      operation,
      entity,
      timestamp: new Date(),
      retries: 0,
      maxRetries: this.config.maxRetries,
    }

    this.queue.push(task)
    this.logger.debug(`Task queued: ${task.id}`)
  }

  /**
   * Start background task processing
   */
  private startProcessing(): void {
    if (this.processingInterval) {
      return
    }

    this.processingInterval = setInterval(async () => {
      if (this.queue.length === 0) {
        return
      }

      await this.processBatch()
    }, this.config.processingIntervalMs)
  }

  /**
   * Stop background task processing
   */
  private stopProcessing(): void {
    this.isShuttingDown = true

    if (this.processingInterval) {
      clearInterval(this.processingInterval)
      this.processingInterval = null
    }

    // Process remaining tasks synchronously during shutdown
    if (this.queue.length > 0) {
      this.logger.log(`Processing ${this.queue.length} remaining tasks during shutdown`)
      // Give a brief moment to process critical tasks
      setTimeout(() => this.processBatch(), 100)
    }
  }

  /**
   * Process a batch of tasks
   */
  private async processBatch(): Promise<void> {
    const batch: CacheInvalidationTask[] = []

    // Get tasks that aren't currently being processed
    for (let i = 0; i < Math.min(this.config.batchSize, this.queue.length); i++) {
      const task = this.queue[i]
      if (!this.processing.has(task.id)) {
        batch.push(task)
        this.processing.add(task.id)
      }
    }

    if (batch.length === 0) {
      return
    }

    // Process tasks in parallel
    const promises = batch.map(task => this.processTask(task))
    await Promise.allSettled(promises)
  }

  /**
 * Process a single task
 */
  private async processTask(task: CacheInvalidationTask): Promise<void> {
    try {
      this.logger.debug(`Processing task: ${task.id}`)

      // Perform cache invalidation using injected service
      await this.cacheInvalidationService.invalidateEntity(
        task.entity,
        task.operation as any,
        task.entityName,
      )

      // Remove completed task from queue
      this.removeTaskFromQueue(task.id)
      this.processing.delete(task.id)

      this.logger.debug(`Task completed: ${task.id}`)
    } catch (error: any) {
      this.logger.error(`Task failed: ${task.id}`, error.message)
      await this.handleTaskFailure(task, error)
    }
  }

  /**
   * Handle task failure with retry logic
   */
  private async handleTaskFailure(task: CacheInvalidationTask, error: Error): Promise<void> {
    this.processing.delete(task.id)
    task.retries++

    if (task.retries < task.maxRetries) {
      setTimeout(() => {
        this.logger.debug(`Retrying task: ${task.id} (attempt ${task.retries + 1}/${task.maxRetries})`)
      }, this.config.retryDelayMs * task.retries) // Exponential backoff
    } else {
      // Max retries reached, remove task
      this.logger.error(`Task failed permanently: ${task.id}`, error.message)
      this.removeTaskFromQueue(task.id)
    }
  }

  /**
   * Remove task from queue
   */
  private removeTaskFromQueue(taskId: string): void {
    const index = this.queue.findIndex(t => t.id === taskId)
    if (index !== -1) {
      this.queue.splice(index, 1)
    }
  }

  /**
   * Get queue statistics
   */
  getQueueStats(): {
    queueSize: number
    processing: number
    isProcessing: boolean
  } {
    return {
      queueSize: this.queue.length,
      processing: this.processing.size,
      isProcessing: !!this.processingInterval,
    }
  }

  /**
   * Clear the queue (for testing)
   */
  clearQueue(): void {
    this.queue.length = 0
    this.processing.clear()
    this.logger.warn('Queue cleared')
  }
} 
import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { ScheduledProgramEntity } from '../../../../modules/scheduled-programs/entities/scheduled-program.entity'

@Injectable()
export class ScheduledProgramCacheStrategy implements CacheInvalidationStrategy<ScheduledProgramEntity> {

  getCacheKeys(entity: ScheduledProgramEntity): string[] {
    const patterns: string[] = []

    // Scheduled program listing endpoints
    patterns.push('/scheduled-programs*')
    patterns.push('*/scheduled-programs*')

    // Specific scheduled program detail endpoints
    if (entity.id) {
      patterns.push(`*/scheduled-programs/${entity.id}*`)
      patterns.push(`/scheduled-programs/${entity.id}*`)
    }

    // Status-based caching
    if (entity.status) {
      patterns.push(`*/scheduled-programs?*status=${entity.status}*`)
      patterns.push(`*/scheduled-programs*status*${entity.status}*`)
    }

    // Date-based caching
    if (entity.start_date) {
      const dateStr = entity.start_date.toISOString().split('T')[0]
      patterns.push(`*/scheduled-programs?*start_date*${dateStr}*`)
      patterns.push(`*/scheduled-programs*date*${dateStr}*`)
    }

    if (entity.end_date) {
      const dateStr = entity.end_date.toISOString().split('T')[0]
      patterns.push(`*/scheduled-programs?*end_date*${dateStr}*`)
      patterns.push(`*/scheduled-programs*date*${dateStr}*`)
    }

    return patterns
  }

  getRelatedCacheKeys(entity: ScheduledProgramEntity): string[] {
    const patterns: string[] = []

    // Related program cache invalidation
    if (entity.program_id) {
      patterns.push(`*/programs/${entity.program_id}*`)
      patterns.push(`/programs/${entity.program_id}*`)
    }

    // Related scheduled sessions
    patterns.push(`*/scheduled-sessions*`)
    patterns.push('/scheduled-sessions*')

    // Related instructors (if the scheduled program has instructor assignments)
    patterns.push(`*/instructors*`)
    patterns.push('/instructors*')

    return patterns
  }
} 
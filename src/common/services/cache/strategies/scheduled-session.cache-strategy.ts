import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { ScheduledSessionEntity } from '../../../../modules/scheduled-sessions/entities/scheduled-session.entity'

@Injectable()
export class ScheduledSessionCacheStrategy
  implements CacheInvalidationStrategy<ScheduledSessionEntity> {
  getCacheKeys(entity: ScheduledSessionEntity): string[] {
    const patterns: string[] = []

    patterns.push('/scheduled-sessions*')
    patterns.push('*/scheduled-sessions*')

    if (entity.id) {
      patterns.push(`*/scheduled-sessions/${entity.id}*`)
      patterns.push(`/scheduled-sessions/${entity.id}*`)
    }

    if (entity.scheduled_program_id) {
      patterns.push(`*/scheduled-sessions/program/${entity.scheduled_program_id}*`)
      patterns.push(`/scheduled-sessions/program/${entity.scheduled_program_id}*`)
    }

    if (entity.status) {
      patterns.push(`*/scheduled-sessions?*status=${entity.status}*`)
      patterns.push(`*/scheduled-sessions*status*${entity.status}*`)
    }

    // Date-based caching
    if (entity.scheduled_date) {
      const dateStr = entity.scheduled_date.toISOString().split('T')[0]
      patterns.push(`*/scheduled-sessions?*scheduled_date*${dateStr}*`)
      patterns.push(`*/scheduled-sessions*date*${dateStr}*`)
    }

    return patterns
  }

  getRelatedCacheKeys(entity: ScheduledSessionEntity): string[] {
    const patterns: string[] = []

    if (entity.scheduled_program_id) {
      patterns.push(`*/scheduled-programs/${entity.scheduled_program_id}*`)
      patterns.push(`/scheduled-programs/${entity.scheduled_program_id}*`)
      patterns.push(`*/scheduled-programs*`)
      patterns.push('/scheduled-programs*')
    }

    if (entity.session_id) {
      patterns.push(`*/sessions/${entity.session_id}*`)
      patterns.push(`/sessions/${entity.session_id}*`)
    }

    return patterns
  }
}

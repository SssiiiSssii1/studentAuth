import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { SessionEntity } from '../../../../modules/sessions/entities/session.entity'

@Injectable()
export class SessionCacheStrategy implements CacheInvalidationStrategy<SessionEntity> {

  getCacheKeys(entity: SessionEntity): string[] {
    const patterns: string[] = []

    // Session listing endpoints
    patterns.push('/sessions*')
    patterns.push('*/sessions*')

    // Specific session detail endpoints
    if (entity.id) {
      patterns.push(`*/sessions/${entity.id}*`)
      patterns.push(`/sessions/${entity.id}*`)
    }

    // Sessions by program
    if (entity.program_id) {
      patterns.push(`*/sessions/program/${entity.program_id}*`)
      patterns.push(`/sessions/program/${entity.program_id}*`)
    }

    // Session number based caching
    if (entity.session_number) {
      patterns.push(`*/sessions?*session_number=${entity.session_number}*`)
      patterns.push(`*/sessions*session_number*${entity.session_number}*`)
    }

    return patterns
  }

  getRelatedCacheKeys(entity: SessionEntity): string[] {
    const patterns: string[] = []

    // Related program cache invalidation
    if (entity.program_id) {
      patterns.push(`*/programs/${entity.program_id}*`)
      patterns.push(`/programs/${entity.program_id}*`)
      patterns.push(`*/programs*`)
      patterns.push('/programs*')
    }

    // Related session materials
    patterns.push(`*/session-materials*`)
    patterns.push('/session-materials*')

    // Related scheduled sessions
    patterns.push(`*/scheduled-sessions*`)
    patterns.push('/scheduled-sessions*')

    // Related scheduled programs
    patterns.push(`*/scheduled-programs*`)
    patterns.push('/scheduled-programs*')

    return patterns
  }
} 
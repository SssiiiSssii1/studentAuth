import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { SessionMaterialEntity } from '../../../../modules/session-materials/entities/session-material.entity'

@Injectable()
export class SessionMaterialCacheStrategy implements CacheInvalidationStrategy<SessionMaterialEntity> {

  getCacheKeys(entity: SessionMaterialEntity): string[] {
    const patterns: string[] = []

    // Session material listing endpoints
    patterns.push('/session-materials*')
    patterns.push('*/session-materials*')

    // Specific session material detail endpoints
    if (entity.id) {
      patterns.push(`*/session-materials/${entity.id}*`)
      patterns.push(`/session-materials/${entity.id}*`)
    }

    // Session materials by session
    if (entity.session_id) {
      patterns.push(`*/session-materials/session/${entity.session_id}*`)
      patterns.push(`/session-materials/session/${entity.session_id}*`)
      patterns.push(`*/session-materials/session/${entity.session_id}/files*`)
    }

    // No type-based caching as SessionMaterialEntity doesn't have a type property

    return patterns
  }

  getRelatedCacheKeys(entity: SessionMaterialEntity): string[] {
    const patterns: string[] = []

    // Related session cache invalidation
    if (entity.session_id) {
      patterns.push(`*/sessions/${entity.session_id}*`)
      patterns.push(`/sessions/${entity.session_id}*`)
      patterns.push(`*/sessions*`)
      patterns.push('/sessions*')
    }

    // Related uploads (session materials can have file uploads)
    patterns.push(`*/file-library*`)
    patterns.push('/file-library*')

    return patterns
  }
} 
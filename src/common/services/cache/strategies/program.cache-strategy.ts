import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { ProgramEntity } from '../../../../modules/programs/entities/program.entity'

@Injectable()
export class ProgramCacheStrategy implements CacheInvalidationStrategy<ProgramEntity> {

  getCacheKeys(entity: ProgramEntity): string[] {
    const patterns: string[] = []

    // Program listing endpoints
    patterns.push('/programs*')
    patterns.push('*/programs*')

    // Specific program detail endpoints
    if (entity.id) {
      patterns.push(`*/programs/${entity.id}*`)
      patterns.push(`/programs/${entity.id}*`)
    }

    // Program by tag relationships
    if (entity.tags && entity.tags.length > 0) {
      entity.tags.forEach(tag => {
        patterns.push(`*/programs?*tag*${tag.id}*`)
        patterns.push(`*/programs*tag_ids*${tag.id}*`)
      })
    }

    // Status-based caching
    if (entity.status) {
      patterns.push(`*/programs?*status=${entity.status}*`)
      patterns.push(`*/programs*status*${entity.status}*`)
    }

    // Level-based caching
    if (entity.level) {
      patterns.push(`*/programs?*level=${entity.level}*`)
      patterns.push(`*/programs*level*${entity.level}*`)
    }

    return patterns
  }

  getRelatedCacheKeys(_entity: ProgramEntity): string[] {
    const patterns: string[] = []

    // Related sessions cache invalidation
    patterns.push(`*/sessions*`)
    patterns.push('/sessions*')

    // Related scheduled programs
    patterns.push(`*/scheduled-programs*`)
    patterns.push('/scheduled-programs*')

    // Tag-related invalidations
    patterns.push(`*/tags*`)
    patterns.push('/tags*')

    // File library (if program has uploads)
    patterns.push(`*/file-library*`)
    patterns.push('/file-library*')

    // Enum endpoints might be affected
    patterns.push(`*/enums*`)
    patterns.push('/enums*')

    return patterns
  }
} 
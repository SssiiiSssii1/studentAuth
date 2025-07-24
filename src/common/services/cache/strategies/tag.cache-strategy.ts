import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { TagEntity } from '../../../../modules/tags/entities/tag.entity'

@Injectable()
export class TagCacheStrategy implements CacheInvalidationStrategy<TagEntity> {

  getCacheKeys(entity: TagEntity): string[] {
    const patterns: string[] = []

    // Tag listing endpoints
    patterns.push('/tags*')
    patterns.push('*/tags*')

    // Specific tag detail endpoints
    if (entity.id) {
      patterns.push(`*/tags/${entity.id}*`)
      patterns.push(`/tags/${entity.id}*`)
    }

    return patterns
  }

  getRelatedCacheKeys(): string[] {
    const patterns: string[] = []

    // Related programs cache invalidation (tags are linked to programs)
    patterns.push(`*/programs*`)
    patterns.push('/programs*')

    return patterns
  }
} 
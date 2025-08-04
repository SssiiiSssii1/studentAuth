import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { ManagementEntity } from '../../../../modules/management/entities/management.entity'

@Injectable()
export class InstructorCacheStrategy implements CacheInvalidationStrategy<ManagementEntity> {

  getCacheKeys(entity: ManagementEntity): string[] {
    const patterns: string[] = []

    // Instructor listing endpoints
    patterns.push('/instructors*')
    patterns.push('*/instructors*')

    // Specific instructor detail endpoints
    if (entity.id) {
      patterns.push(`*/instructors/${entity.id}*`)
      patterns.push(`/instructors/${entity.id}*`)
    }

    // Availability endpoints
    patterns.push(`*/instructors/availability*`)
    patterns.push(`/instructors/availability*`)

    return patterns
  }

  getRelatedCacheKeys(): string[] {
    const patterns: string[] = []

    // Related scheduled programs (instructors are assigned to scheduled programs)
    patterns.push(`*/scheduled-programs*`)
    patterns.push('/scheduled-programs*')

    // Related scheduled sessions
    patterns.push(`*/scheduled-sessions*`)
    patterns.push('/scheduled-sessions*')

    return patterns
  }
} 
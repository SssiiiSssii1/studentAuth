import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { InstructorEntity } from '../../../../modules/instructors/entities/instructor.entity'

@Injectable()
export class InstructorCacheStrategy implements CacheInvalidationStrategy<InstructorEntity> {

  getCacheKeys(entity: InstructorEntity): string[] {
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
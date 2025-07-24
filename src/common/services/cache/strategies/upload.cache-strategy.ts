import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { UploadEntity } from '../../../../modules/uploads/entities/upload.entity'
import { UploadEntityType } from '../../../enums/upload-types.enum'

@Injectable()
export class UploadCacheStrategy implements CacheInvalidationStrategy<UploadEntity> {

  getCacheKeys(entity: UploadEntity): string[] {
    const patterns: string[] = []

    // File library endpoints
    patterns.push('/file-library*')
    patterns.push('*/file-library*')

    // Specific file endpoints
    if (entity.id) {
      patterns.push(`*/file-library/${entity.id}*`)
      patterns.push(`/file-library/${entity.id}*`)
    }

    // Category-based caching
    if (entity.category) {
      patterns.push(`*/file-library?*category=${entity.category}*`)
      patterns.push(`*/file-library*category*${entity.category}*`)
    }

    // File type based caching
    if (entity.file_type) {
      patterns.push(`*/file-library?*fileTypes*${entity.file_type}*`)
      patterns.push(`*/file-library*file_type*${entity.file_type}*`)
    }

    // Extension based caching (extracted from file_name)
    if (entity.file_name) {
      const extension = entity.file_name.split('.').pop()
      if (extension) {
        patterns.push(`*/file-library?*extensions*${extension}*`)
        patterns.push(`*/file-library*extension*${extension}*`)
      }
    }

    return patterns
  }

  getRelatedCacheKeys(entity: UploadEntity): string[] {
    const patterns: string[] = []

    // Related entity cache invalidation based on entity_type and entity_id
    if (entity.entity_type && entity.entity_id) {
      switch (entity.entity_type) {
        case UploadEntityType.PROGRAM:
          patterns.push(`*/programs/${entity.entity_id}*`)
          patterns.push(`/programs/${entity.entity_id}*`)
          patterns.push(`*/programs*`)
          break
        case UploadEntityType.SESSION:
          patterns.push(`*/sessions/${entity.entity_id}*`)
          patterns.push(`/sessions/${entity.entity_id}*`)
          patterns.push(`*/sessions*`)
          break
        case UploadEntityType.SESSION_MATERIAL:
          patterns.push(`*/session-materials/${entity.entity_id}*`)
          patterns.push(`/session-materials/${entity.entity_id}*`)
          patterns.push(`*/session-materials*`)
          break
      }
    }

    return patterns
  }
} 
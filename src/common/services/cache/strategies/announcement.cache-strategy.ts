import { Injectable } from '@nestjs/common'
import { CacheInvalidationStrategy } from '../../../interfaces/cache-invalidation.interface'
import { AnnouncementEntity } from '../../../../modules/announcements/entities/announcement.entity'

@Injectable()
export class AnnouncementCacheStrategy implements CacheInvalidationStrategy<AnnouncementEntity> {

  getCacheKeys(entity: AnnouncementEntity): string[] {
    const patterns: string[] = []

    // Announcement listing endpoints
    patterns.push('/announcements*')
    patterns.push('*/announcements*')

    // Specific announcement detail endpoints
    if (entity.id) {
      patterns.push(`*/announcements/${entity.id}*`)
      patterns.push(`/announcements/${entity.id}*`)
    }

    // Visibility-based caching
    if (entity.visibility) {
      patterns.push(`*/announcements/visibility/${entity.visibility}*`)
      patterns.push(`/announcements/visibility/${entity.visibility}*`)
      patterns.push(`*/announcements?*visibility=${entity.visibility}*`)
      patterns.push(`*/announcements*visibility*${entity.visibility}*`)
    }

    // Active announcements cache
    if (entity.is_active) {
      patterns.push(`*/announcements/active*`)
      patterns.push(`/announcements/active*`)
      patterns.push(`*/announcements?*is_active=true*`)
      patterns.push(`*/announcements*active*`)
    }

    return patterns
  }

  getRelatedCacheKeys(_entity: AnnouncementEntity): string[] {
    const patterns: string[] = []

    // No direct related entities for announcements
    // But might affect dashboard or summary endpoints in the future

    return patterns
  }
} 
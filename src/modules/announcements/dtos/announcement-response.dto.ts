import { AnnouncementVisibility } from '@common/enums'

/**
 * Clean response interface for announcement data without circular references
 */
export interface AnnouncementResponse {
  id: string
  title: string
  message: string
  visibility: AnnouncementVisibility
  is_active: boolean
  scheduled_program_id: string
  created_at: Date
  updated_at: Date
}
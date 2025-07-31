import { ProgramLevel, ProgramStatus } from '@common/enums'

/**
 * Clean response interface for program data without circular references
 */
export interface ProgramResponse {
  id: string
  title: string
  description?: string
  what_course_about?: string
  software?: string
  level?: ProgramLevel
  course_card_photo?: string
  course_details_gif?: string
  preview_video?: string
  price?: number
  status: ProgramStatus
  created_at: Date
  updated_at: Date
}
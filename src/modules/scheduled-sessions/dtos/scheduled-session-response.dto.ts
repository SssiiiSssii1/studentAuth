import { ScheduledSessionStatus } from '@common/enums'

/**
 * Clean response interface for scheduled session data without circular references
 */
export interface ScheduledSessionResponse {
  id: string
  scheduled_date: Date | null
  start_time: string | null
  end_time: string | null
  status: ScheduledSessionStatus
  is_selected: boolean
  scheduled_program_id: string
  session_id: string
  created_at: Date
  updated_at: Date
}
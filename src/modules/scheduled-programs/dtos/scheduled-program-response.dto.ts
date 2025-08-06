import { ScheduledProgramStatus } from '@common/enums'

export interface ScheduledProgramResponse {
  id: string
  start_date: Date
  end_date: Date
  discount: number
  status: ScheduledProgramStatus
  program_id: string
  created_at: Date
  updated_at: Date
}
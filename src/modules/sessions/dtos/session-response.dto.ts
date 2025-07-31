/**
 * Clean response interface for session data without circular references
 */
export interface SessionResponse {
  id: string
  session_number: number
  title: string
  description?: string
  thumbnail?: string
  program_id: string
  created_at: Date
  updated_at: Date
}
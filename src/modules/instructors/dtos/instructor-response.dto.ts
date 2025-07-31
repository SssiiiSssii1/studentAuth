/**
 * Clean response interface for instructor data without circular references
 */
export interface InstructorResponse {
  id: string
  name: string
  email: string
  bio?: string
  created_at: Date
  updated_at: Date
}
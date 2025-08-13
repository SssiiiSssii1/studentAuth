import { ApiProperty } from '@nestjs/swagger'

export class GradeSchema {
  @ApiProperty({ example: 'grade-uuid-123' })
  id: string

  @ApiProperty({ example: 85, description: 'Grade percentage (0-100)' })
  gradePercentage: number

  @ApiProperty({ example: 'Excellent work! Well-structured code.' })
  feedback?: string

  @ApiProperty({ example: 'graded', enum: ['fail', 'graded', 'not-submitted'] })
  status: string

  @ApiProperty({ example: 'assignment-uuid-456' })
  assignmentId: string

  @ApiProperty({ example: 'student-uuid-789' })
  studentId: string

  @ApiProperty({ example: 'instructor-uuid-123' })
  gradedById: string

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  gradeAt: Date

  @ApiProperty({ example: '2024-01-15T10:00:00.000Z' })
  created_at: Date

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  updated_at: Date
}



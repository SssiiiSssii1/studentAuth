import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { AssignmentResponseSchema } from './assignment-response.schema'

export class SubmissionSummaryDto {
  @ApiProperty({ example: 'John Doe' })
  studentName: string

  @ApiProperty({ example: 'student-uuid-123' })
  student_id: string

  @ApiProperty({ example: 'graded', enum: ['graded', 'not-graded', 'not-started'] })
  status: 'graded' | 'not-graded' | 'not-started'

  @ApiPropertyOptional({ example: '2024-01-15T14:30:00Z', nullable: true })
  submittedOn: Date | null

  @ApiPropertyOptional({ type: [Object], nullable: true })
  submissionFiles: any[] | null

  @ApiPropertyOptional({ example: 'Well done', nullable: true })
  comments: string | null

  @ApiPropertyOptional({ example: 85, nullable: true })
  gradeScore: number | null

  @ApiPropertyOptional({ example: 'Good structure', nullable: true })
  feedback: string | null
}

export class AssignmentWithSubmissionsDto {
  @ApiProperty({ type: AssignmentResponseSchema })
  assignment: AssignmentResponseSchema

  @ApiProperty({ type: [SubmissionSummaryDto] })
  submissions: SubmissionSummaryDto[]
}



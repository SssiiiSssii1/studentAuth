import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class SubmissionFileSchema {
  @ApiProperty({ example: 'project_report.pdf' })
  filename: string

  @ApiProperty({ example: 'https://storage.example.com/files/project_report.pdf' })
  url: string

  @ApiProperty({ example: 2048576 })
  size: number

  @ApiProperty({ example: 'application/pdf' })
  type: string
}

export class AssignmentSubmissionSchema {
  @ApiProperty({ example: 'submission-uuid-123' })
  id: string

  @ApiProperty({ example: 'assignment-uuid-123' })
  assignment_id: string

  @ApiProperty({ example: 'student-uuid-456' })
  student_id: string

  @ApiPropertyOptional({ type: [SubmissionFileSchema] })
  submission_files?: SubmissionFileSchema[]

  @ApiProperty({ example: '2024-01-15T14:30:00Z' })
  submitted_at: Date

  @ApiPropertyOptional({ example: 'This is a comment' })
  comment?: string

  @ApiProperty({ example: '2024-01-15T14:30:00Z' })
  created_at: Date

  @ApiProperty({ example: '2024-01-15T14:30:00Z' })
  updated_at: Date
}



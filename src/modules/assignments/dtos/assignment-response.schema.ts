import { ApiProperty } from '@nestjs/swagger'

export class AssignmentResponseSchema {
  @ApiProperty({ example: 'uuid-string', description: 'Assignment ID' })
  id: string

  @ApiProperty({ example: 'Final Project Assignment', description: 'Title of the assignment' })
  title: string

  @ApiProperty({ description: 'Specific requirements and criteria for the assignment' })
  requirements: string

  @ApiProperty({ example: 'program-uuid-123', description: 'Scheduled program ID' })
  scheduledProgramId: string

  @ApiProperty({ example: 'instructor-uuid-123', description: 'Creator (instructor) ID' })
  createdById: string

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z', description: 'Start date' })
  startDate: Date

  @ApiProperty({ example: '2024-01-15T23:59:59.000Z', description: 'End date' })
  endDate: Date

  @ApiProperty({ example: '2024-01-15T10:00:00.000Z' })
  created_at: Date

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  updated_at: Date
}

export class AssignmentSummaryDto {
  @ApiProperty({ example: 'uuid-string' })
  id: string

  @ApiProperty({ example: 'Final Project Assignment' })
  title: string

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  startDate: Date

  @ApiProperty({ example: '2024-01-15T23:59:59.000Z' })
  endDate: Date
}



import { ApiProperty } from '@nestjs/swagger'
import { ScheduledProgramStatus } from '@common/enums'

/**
 * Schema class for Swagger documentation of ScheduledProgramResponse
 */
export class ScheduledProgramResponseSchema {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Scheduled program unique identifier',
  })
  id: string

  @ApiProperty({
    example: '2024-01-15T09:00:00Z',
    description: 'Start date and time of the scheduled program',
  })
  start_date: Date

  @ApiProperty({
    example: '2024-03-15T18:00:00Z',
    description: 'End date and time of the scheduled program',
  })
  end_date: Date

  @ApiProperty({
    example: 15.5,
    description: 'Discount percentage (0-100)',
  })
  discount: number

  @ApiProperty({
    example: ScheduledProgramStatus.ACTIVE,
    description: 'Current status of the scheduled program',
    enum: ScheduledProgramStatus,
  })
  status: ScheduledProgramStatus

  @ApiProperty({
    example: '456e7890-e89b-12d3-a456-426614174000',
    description: 'ID of the base program',
  })
  program_id: string

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the scheduled program was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-16T14:20:00Z',
    description: 'When the scheduled program was last updated',
  })
  updated_at: Date
}
import { ApiProperty } from '@nestjs/swagger'
import { ScheduledSessionStatus } from '@common/enums'

/**
 * Schema class for Swagger documentation of ScheduledSessionResponse
 */
export class ScheduledSessionResponseSchema {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Scheduled session unique identifier',
  })
  id: string

  @ApiProperty({
    example: '2024-01-20T10:00:00Z',
    description: 'Date and time when the session is scheduled',
    required: false,
  })
  scheduled_date: Date | null

  @ApiProperty({
    example: '10:00:00',
    description: 'Start time of the session (UTC)',
    required: false,
  })
  start_time: string | null

  @ApiProperty({
    example: '12:00:00',
    description: 'End time of the session (UTC)',
    required: false,
  })
  end_time: string | null

  @ApiProperty({
    example: ScheduledSessionStatus.SCHEDULED,
    description: 'Current status of the scheduled session',
    enum: ScheduledSessionStatus,
  })
  status: ScheduledSessionStatus

  @ApiProperty({
    example: true,
    description: 'Whether this session is selected/included in the scheduled program',
  })
  is_selected: boolean

  @ApiProperty({
    example: '456e7890-e89b-12d3-a456-426614174000',
    description: 'ID of the scheduled program',
  })
  scheduled_program_id: string

  @ApiProperty({
    example: '789e0123-e89b-12d3-a456-426614174000',
    description: 'ID of the base session',
  })
  session_id: string

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the scheduled session was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-16T14:20:00Z',
    description: 'When the scheduled session was last updated',
  })
  updated_at: Date
}
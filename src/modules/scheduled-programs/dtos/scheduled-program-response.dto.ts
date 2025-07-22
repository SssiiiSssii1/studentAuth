import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { ScheduledProgramStatus } from '@common/enums'
import { InstructorEntity } from '../../instructors/entities/instructor.entity'
import { ProgramEntity } from '../../programs/entities/program.entity'
import { ScheduledSessionEntity } from '../../scheduled-sessions/entities/scheduled-session.entity'

export class ScheduledProgramResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Scheduled program ID',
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
    minimum: 0,
    maximum: 100,
  })
  discount: number

  @ApiProperty({
    example: ScheduledProgramStatus.ACTIVE,
    description: 'Current status of the scheduled program',
    enum: ScheduledProgramStatus,
  })
  status: ScheduledProgramStatus

  @ApiProperty({
    description: 'The base program being scheduled',
    type: () => ProgramEntity,
  })
  program: ProgramEntity

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the base program',
  })
  program_id: string

  @ApiProperty({
    description: 'Instructors assigned to this scheduled program',
    type: () => [InstructorEntity],
  })
  instructors: InstructorEntity[]

  @ApiProperty({
    description: 'Scheduled sessions for this program',
    type: () => [ScheduledSessionEntity],
  })
  scheduled_sessions: ScheduledSessionEntity[]

  @ApiProperty({
    example: 299.99,
    description: 'Original price of the program (from base program)',
  })
  original_price: number

  @ApiProperty({
    example: 254.99,
    description: 'Price after applying discount (calculated field)',
  })
  discounted_price: number

  @ApiProperty({
    example: 45.00,
    description: 'Amount saved due to discount (calculated field)',
  })
  discount_amount: number

  @ApiProperty({
    example: true,
    description: 'Whether this scheduled program has a discount applied',
  })
  has_discount: boolean

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'Creation timestamp',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'Last update timestamp',
  })
  updated_at: Date

  @ApiPropertyOptional({
    example: null,
    description: 'Deletion timestamp if soft deleted',
  })
  deleted_at?: Date
} 
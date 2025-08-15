import { UUIDField, NumberField, ArrayField, DateField, TimeField } from '@common/smart-docs'
import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsDate,
  ValidateIf,
  ValidateNested,
  Matches,
  IsString,
  IsUUID,
} from 'class-validator'

export class ScheduledSessionCreationDto {
  @UUIDField({
    example: '123e4567-e89b-12d3-a456-426614174001',
    description: 'ID of the session to schedule',
  })
  session_id: string

  @DateField({
    example: '2024-01-20T10:00:00Z',
    description: 'Date and time when the session is scheduled',
  })
  scheduled_date: Date

  @TimeField({
    example: '10:00:00',
    description: 'Start time of the session (UTC) in HH:mm:ss format',
  })
  start_time: string

  @TimeField({
    example: '12:00:00',
    description: 'End time of the session (UTC) in HH:mm:ss format',
  })
  end_time: string
}

export class CreateScheduledProgramDto {
  @DateField({
    example: '2024-01-15T09:00:00Z',
    description: 'Start date and time of the scheduled program',
  })
  start_date: Date

  @DateField({
    example: '2024-03-15T18:00:00Z',
    description: 'End date and time of the scheduled program',
  })
  @ValidateIf(o => o.start_date && o.end_date > o.start_date)
  end_date: Date

  @UUIDField({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the base program to schedule',
  })
  program_id: string

  @NumberField({
    example: 15.5,
    description: 'Discount percentage (0-100)',
    min: 0,
    max: 100,
  })
  discount: number

  @ArrayField(String, {
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'Array of instructor IDs to assign to the program (required)',
  })
  instructor_ids: string[]

  @ApiProperty({
    type: [ScheduledSessionCreationDto],
    description: 'Array of sessions with their scheduling details (required)',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduledSessionCreationDto)
  scheduled_sessions: ScheduledSessionCreationDto[]
}

import { UUIDField, StringField, NumberField } from '@common/smart-docs'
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

  @ApiProperty({
    example: '2024-01-20T10:00:00Z',
    description: 'Date and time when the session is scheduled',
  })
  @Type(() => Date)
  @IsDate()
  scheduled_date: Date

  @ApiProperty({
    example: '10:00:00',
    description: 'Start time of the session (UTC) in HH:mm:ss format',
  })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'start_time must be in HH:mm:ss format',
  })
  start_time: string

  @ApiProperty({
    example: '12:00:00',
    description: 'End time of the session (UTC) in HH:mm:ss format',
  })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'end_time must be in HH:mm:ss format',
  })
  end_time: string
}

export class CreateScheduledProgramDto {
  @ApiProperty({
    example: '2024-01-15T09:00:00Z',
    description: 'Start date and time of the scheduled program',
  })
  @Type(() => Date)
  @IsDate()
  start_date: Date

  @ApiProperty({
    example: '2024-03-15T18:00:00Z',
    description: 'End date and time of the scheduled program',
  })
  @Type(() => Date)
  @IsDate()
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

  @ApiProperty({
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'Array of instructor IDs to assign to the program (required)',
  })
  @IsArray()
  @IsUUID('all', { each: true })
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

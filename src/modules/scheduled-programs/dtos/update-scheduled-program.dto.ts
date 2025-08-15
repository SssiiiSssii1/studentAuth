import { ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsOptional,
  ValidateNested,
} from 'class-validator'
import { OptionalNumberField, OptionalUUIDArrayField, OptionalDateField, OptionalTimeField, UUIDField } from '@common/smart-docs'

export class UpdateProgramScheduledSessionDto {
  @UUIDField({
    example: '123e4567-e89b-12d3-a456-426614174001',
    description: 'ID of the session to schedule (required for updates)',
  })
  session_id: string

  @ApiPropertyOptional({
    example: true,
    description: 'Whether this session should be selected/included in the scheduled program. When false, scheduling data is ignored.',
  })
  @IsOptional()
  @IsBoolean()
  is_selected?: boolean

  @OptionalDateField({
    description: 'Date and time when the session is scheduled (required when is_selected is true)',
  })
  scheduled_date?: Date | null

  @OptionalTimeField({
    description: 'Start time of the session in HH:mm:ss format (required when is_selected is true)',
  })
  start_time?: string | null

  @OptionalTimeField({
    description: 'End time of the session in HH:mm:ss format (required when is_selected is true)',
  })
  end_time?: string | null
}

export class UpdateScheduledProgramDto {
  @OptionalDateField({ description: 'Start date and time of the scheduled program' })
  start_date?: Date

  @OptionalDateField({ description: 'End date and time of the scheduled program' })
  end_date?: Date

  @OptionalNumberField({
    description: 'Discount percentage (0-100)',
    min: 0,
    max: 100,
  })
  discount?: number

  @OptionalUUIDArrayField({
    description: 'Complete array of instructor IDs (replaces existing instructors)',
  })
  instructor_ids?: string[]

  @ApiPropertyOptional({
    type: [UpdateProgramScheduledSessionDto],
    description:
      'Array of sessions with their updated scheduling details. Use is_selected: false to deselect sessions, is_selected: true with scheduling data to select sessions.',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateProgramScheduledSessionDto)
  scheduled_sessions?: UpdateProgramScheduledSessionDto[]
}

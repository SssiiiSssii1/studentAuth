import { ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator'

export class UpdateProgramScheduledSessionDto {
  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174001',
    description: 'ID of the session to schedule (required for updates)',
  })
  @IsUUID()
  session_id: string

  @ApiPropertyOptional({
    example: true,
    description: 'Whether this session should be selected/included in the scheduled program. When false, scheduling data is ignored.',
  })
  @IsOptional()
  @IsBoolean()
  is_selected?: boolean

  @ApiPropertyOptional({
    example: '2024-01-20T10:00:00Z',
    description: 'Date and time when the session is scheduled (required when is_selected is true)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scheduled_date?: Date | null

  @ApiPropertyOptional({
    example: '10:00:00',
    description: 'Start time of the session in HH:mm:ss format (required when is_selected is true)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'start_time must be in HH:mm:ss format',
  })
  start_time?: string | null

  @ApiPropertyOptional({
    example: '12:00:00',
    description: 'End time of the session in HH:mm:ss format (required when is_selected is true)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'end_time must be in HH:mm:ss format',
  })
  end_time?: string | null
}

export class UpdateScheduledProgramDto {
  @ApiPropertyOptional({
    example: '2024-01-15T09:00:00Z',
    description: 'Start date and time of the scheduled program',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  start_date?: Date

  @ApiPropertyOptional({
    example: '2024-03-15T18:00:00Z',
    description: 'End date and time of the scheduled program',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  end_date?: Date

  @ApiPropertyOptional({
    example: 15.5,
    description: 'Discount percentage (0-100)',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discount?: number

  @ApiPropertyOptional({
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'Complete array of instructor IDs (replaces existing instructors)',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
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

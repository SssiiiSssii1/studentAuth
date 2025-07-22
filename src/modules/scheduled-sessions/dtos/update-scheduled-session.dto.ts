import { ScheduledSessionStatus } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator'

export class UpdateScheduledSessionDto {
  @ApiPropertyOptional({
    example: '2024-01-20T10:00:00Z',
    description: 'Date and time when the session is scheduled (can be null to unschedule)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scheduled_date?: Date | null

  @ApiPropertyOptional({
    example: '10:00:00',
    description: 'Start time of the session (UTC) in HH:mm:ss format (can be null to unschedule)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'start_time must be in HH:mm:ss format',
  })
  start_time?: string | null

  @ApiPropertyOptional({
    example: '12:00:00',
    description: 'End time of the session (UTC) in HH:mm:ss format (can be null to unschedule)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'end_time must be in HH:mm:ss format',
  })
  end_time?: string | null

  @ApiPropertyOptional({
    enum: ScheduledSessionStatus,
    example: ScheduledSessionStatus.ONGOING,
    description: 'Status of the scheduled session',
  })
  @IsOptional()
  @IsEnum(ScheduledSessionStatus)
  status?: ScheduledSessionStatus
} 
import { ScheduledSessionStatus } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator'

export class CreateScheduledSessionDto {
  @ApiPropertyOptional({
    example: '2024-01-20T10:00:00Z',
    description: 'Date and time when the session is scheduled (can be null if not scheduled yet)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scheduled_date?: Date | null

  @ApiPropertyOptional({
    example: '10:00:00',
    description: 'Start time of the session (UTC) in HH:mm:ss format (can be null if not scheduled yet)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'start_time must be in HH:mm:ss format',
  })
  start_time?: string | null

  @ApiPropertyOptional({
    example: '12:00:00',
    description: 'End time of the session (UTC) in HH:mm:ss format (can be null if not scheduled yet)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'end_time must be in HH:mm:ss format',
  })
  end_time?: string | null

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the scheduled program this session belongs to',
  })
  @IsUUID()
  scheduled_program_id: string

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the base session being scheduled',
  })
  @IsUUID()
  session_id: string

  @ApiPropertyOptional({
    enum: ScheduledSessionStatus,
    example: ScheduledSessionStatus.SCHEDULED,
    description: 'Initial status of the scheduled session',
  })
  @IsOptional()
  @IsEnum(ScheduledSessionStatus)
  status?: ScheduledSessionStatus
} 
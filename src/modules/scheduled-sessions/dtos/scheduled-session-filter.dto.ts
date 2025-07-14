import { AbstractFilter } from '@common/abstract'
import { ScheduledSessionStatus } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsDate, IsEnum, IsOptional, IsUUID } from 'class-validator'

export class ScheduledSessionFilterDto extends AbstractFilter<any> {
  @ApiPropertyOptional({
    enum: ScheduledSessionStatus,
    example: ScheduledSessionStatus.SCHEDULED,
    description: 'Filter by session status',
  })
  @IsOptional()
  @IsEnum(ScheduledSessionStatus)
  status?: ScheduledSessionStatus

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Filter by scheduled program ID',
  })
  @IsOptional()
  @IsUUID()
  scheduled_program_id?: string

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Filter by base session ID',
  })
  @IsOptional()
  @IsUUID()
  session_id?: string

  @ApiPropertyOptional({
    example: '2024-01-01T00:00:00Z',
    description: 'Filter by scheduled date (after this date)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scheduled_date_from?: Date

  @ApiPropertyOptional({
    example: '2024-12-31T23:59:59Z',
    description: 'Filter by scheduled date (before this date)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scheduled_date_to?: Date

  constructor(partial: Partial<ScheduledSessionFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }
} 
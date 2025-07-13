import { AbstractFilter } from '@common/abstract'
import { ScheduledProgramStatus } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsDate, IsEnum, IsOptional, IsUUID } from 'class-validator'

export class ScheduledProgramFilterDto extends AbstractFilter<any> {
  @ApiPropertyOptional({
    enum: ScheduledProgramStatus,
    example: ScheduledProgramStatus.ACTIVE,
    description: 'Filter by program status',
  })
  @IsOptional()
  @IsEnum(ScheduledProgramStatus)
  status?: ScheduledProgramStatus

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Filter by base program ID',
  })
  @IsOptional()
  @IsUUID()
  program_id?: string

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Filter by instructor ID',
  })
  @IsOptional()
  @IsUUID()
  instructor_id?: string

  @ApiPropertyOptional({
    example: '2024-01-01T00:00:00Z',
    description: 'Filter by start date (after this date)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  start_date_from?: Date

  @ApiPropertyOptional({
    example: '2024-12-31T23:59:59Z',
    description: 'Filter by start date (before this date)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  start_date_to?: Date

  @ApiPropertyOptional({
    example: '2024-01-01T00:00:00Z',
    description: 'Filter by end date (after this date)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  end_date_from?: Date

  @ApiPropertyOptional({
    example: '2024-12-31T23:59:59Z',
    description: 'Filter by end date (before this date)',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  end_date_to?: Date

  constructor(partial: Partial<ScheduledProgramFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }
} 
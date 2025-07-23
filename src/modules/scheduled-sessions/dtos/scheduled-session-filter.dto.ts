import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsDate, IsEnum, IsOptional, IsUUID } from 'class-validator'
import {
  Between,
  FindManyOptions,
  LessThanOrEqual,
  MoreThanOrEqual,
} from 'typeorm'
import { AbstractFilter } from '../../../common/abstract/abstract.filter'
import { ScheduledSessionStatus } from '../../../common/enums'
import { ScheduledSessionEntity } from '../entities/scheduled-session.entity'

export class ScheduledSessionFilterDto extends AbstractFilter<ScheduledSessionEntity> {
  @ApiProperty({
    description: 'Filter by session status',
    required: false,
    enum: ScheduledSessionStatus,
  })
  @IsOptional()
  @IsEnum(ScheduledSessionStatus)
  status?: ScheduledSessionStatus

  @ApiProperty({
    description: 'Filter by scheduled program ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  scheduled_program_id?: string

  @ApiProperty({
    description: 'Filter by base session ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  session_id?: string

  @ApiProperty({
    description: 'Filter by scheduled date (after this date)',
    required: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scheduled_date_from?: Date

  @ApiProperty({
    description: 'Filter by scheduled date (before this date)',
    required: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  scheduled_date_to?: Date

  constructor(partial: Partial<ScheduledSessionFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<ScheduledSessionEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.status) {
      where = { ...where, status: this.status }
    }

    if (this.scheduled_program_id) {
      where = { ...where, scheduled_program: { id: this.scheduled_program_id } }
    }

    if (this.session_id) {
      where = { ...where, session_id: this.session_id }
    }

    if (
      this.scheduled_date_from !== undefined &&
      this.scheduled_date_to !== undefined
    ) {
      where = {
        ...where,
        scheduled_date: Between(
          this.scheduled_date_from,
          this.scheduled_date_to,
        ),
      }
    } else if (this.scheduled_date_from !== undefined) {
      where = {
        ...where,
        scheduled_date: MoreThanOrEqual(this.scheduled_date_from),
      }
    } else if (this.scheduled_date_to !== undefined) {
      where = {
        ...where,
        scheduled_date: LessThanOrEqual(this.scheduled_date_to),
      }
    }

    return where
  }
}

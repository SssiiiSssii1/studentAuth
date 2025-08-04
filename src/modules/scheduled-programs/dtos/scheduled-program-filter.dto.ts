import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsDate, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator'
import {
  Between,
  FindManyOptions,
  LessThanOrEqual,
  Like,
  MoreThanOrEqual,
} from 'typeorm'
import { AbstractFilter } from '../../../common/abstract/abstract.filter'
import { ScheduledProgramStatus } from '../../../common/enums'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'

export class ScheduledProgramFilterDto extends AbstractFilter<ScheduledProgramEntity> {
  @ApiProperty({
    description: 'Filter by program status',
    required: false,
    enum: ScheduledProgramStatus,
  })
  @IsOptional()
  @IsEnum(ScheduledProgramStatus)
  status?: ScheduledProgramStatus

  @ApiProperty({
    description: 'Filter by base program ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  program_id?: string

  @ApiProperty({
    description: 'Filter by instructor ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  instructor_id?: string

  @ApiProperty({
    description: 'Filter by start date (after this date)',
    required: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  start_date_from?: Date

  @ApiProperty({
    description: 'Filter by start date (before this date)',
    required: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  start_date_to?: Date

  @ApiProperty({
    description: 'Filter by end date (after this date)',
    required: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  end_date_from?: Date

  @ApiProperty({
    description: 'Filter by end date (before this date)',
    required: false,
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  end_date_to?: Date

  @ApiProperty({
    description: 'Search in program title',
    required: false,
  })
  @IsOptional()
  @IsString()
  program_title_search?: string

  constructor(partial: Partial<ScheduledProgramFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<ScheduledProgramEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.status) {
      where = { ...where, status: this.status }
    }

    if (this.program_id) {
      where = { ...where, program_id: this.program_id }
    }

    if (this.instructor_id) {
      where = { ...where, instructors: { id: this.instructor_id } }
    }

    if (
      this.start_date_from !== undefined &&
      this.start_date_to !== undefined
    ) {
      where = {
        ...where,
        start_date: Between(this.start_date_from, this.start_date_to),
      }
    } else if (this.start_date_from !== undefined) {
      where = { ...where, start_date: MoreThanOrEqual(this.start_date_from) }
    } else if (this.start_date_to !== undefined) {
      where = { ...where, start_date: LessThanOrEqual(this.start_date_to) }
    }

    if (this.end_date_from !== undefined && this.end_date_to !== undefined) {
      where = {
        ...where,
        end_date: Between(this.end_date_from, this.end_date_to),
      }
    } else if (this.end_date_from !== undefined) {
      where = { ...where, end_date: MoreThanOrEqual(this.end_date_from) }
    } else if (this.end_date_to !== undefined) {
      where = { ...where, end_date: LessThanOrEqual(this.end_date_to) }
    }

    if (this.program_title_search) {
      where = { ...where, program: { title: Like(`%${this.program_title_search}%`) } }
    }

    return where
  }
}

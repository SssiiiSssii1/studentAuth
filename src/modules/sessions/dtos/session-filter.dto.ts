import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator'
import {
  Between,
  FindManyOptions,
  LessThanOrEqual,
  Like,
  MoreThanOrEqual,
} from 'typeorm'
import { AbstractFilter } from '../../../common/abstract/abstract.filter'
import { SessionEntity } from '../entities/session.entity'

export class SessionFilterDto extends AbstractFilter<SessionEntity> {
  @ApiProperty({
    description: 'Search in session title',
    required: false,
  })
  @IsOptional()
  @IsString()
  title_search?: string

  @ApiProperty({
    description: 'Filter by program ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  program_id?: string

  @ApiProperty({
    description: 'Filter by minimum session number',
    required: false,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  session_number_min?: number

  @ApiProperty({
    description: 'Filter by maximum session number',
    required: false,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  session_number_max?: number

  constructor(partial: Partial<SessionFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<SessionEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.title_search) {
      where = { ...where, title: Like(`%${this.title_search}%`) }
    }

    if (this.program_id) {
      where = { ...where, program_id: this.program_id }
    }

    if (
      this.session_number_min !== undefined &&
      this.session_number_max !== undefined
    ) {
      where = {
        ...where,
        session_number: Between(
          this.session_number_min,
          this.session_number_max,
        ),
      }
    } else if (this.session_number_min !== undefined) {
      where = {
        ...where,
        session_number: MoreThanOrEqual(this.session_number_min),
      }
    } else if (this.session_number_max !== undefined) {
      where = {
        ...where,
        session_number: LessThanOrEqual(this.session_number_max),
      }
    }

    return where
  }
}

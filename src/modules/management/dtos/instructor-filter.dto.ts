import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'
import { FindManyOptions, ILike } from 'typeorm'
import { AbstractFilter } from '@src/common/abstract/abstract.filter'
import { ManagementEntity } from '../entities/management.entity'

export class InstructorFilterDto extends AbstractFilter<ManagementEntity> {
  @ApiPropertyOptional({
    description: 'Search in instructor name',
    type: String,
  })
  @IsOptional()
  @IsString()
  name_search?: string

  @ApiPropertyOptional({
    description: 'Search in instructor email',
    type: String,
  })
  @IsOptional()
  @IsString()
  email_search?: string

  constructor(partial: Partial<InstructorFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<ManagementEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.name_search) {
      where = { ...where, name: ILike(`%${this.name_search}%`) }
    }

    if (this.email_search) {
      where = { ...where, email: ILike(`%${this.email_search}%`) }
    }

    return where
  }
}
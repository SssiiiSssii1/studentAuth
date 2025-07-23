import { ApiProperty } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'
import { FindManyOptions, Like } from 'typeorm'
import { AbstractFilter } from '../../../common/abstract/abstract.filter'
import { InstructorEntity } from '../entities/instructor.entity'

export class InstructorFilterDto extends AbstractFilter<InstructorEntity> {
  @ApiProperty({
    description: 'Search in instructor name',
    required: false,
  })
  @IsOptional()
  @IsString()
  name_search?: string

  @ApiProperty({
    description: 'Search in instructor email',
    required: false,
  })
  @IsOptional()
  @IsString()
  email_search?: string

  constructor(partial: Partial<InstructorFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<InstructorEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.name_search) {
      where = { ...where, name: Like(`%${this.name_search}%`) }
    }

    if (this.email_search) {
      where = { ...where, email: Like(`%${this.email_search}%`) }
    }

    return where
  }
}

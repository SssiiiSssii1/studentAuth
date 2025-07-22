import { ApiProperty } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'
import { FindManyOptions, Like } from 'typeorm'
import { AbstractFilter } from '../../../common/abstract/abstract.filter'
import { TagEntity } from '../entities/tag.entity'

export class TagFilterDto extends AbstractFilter<TagEntity> {
  @ApiProperty({
    description: 'Search in tag name',
    required: false,
  })
  @IsOptional()
  @IsString()
  name_search?: string

  constructor(partial: Partial<TagFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<TagEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.name_search) {
      where = { ...where, name: Like(`%${this.name_search}%`) }
    }

    return where
  }
}

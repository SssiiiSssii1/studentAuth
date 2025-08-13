import { ApiPropertyOptional } from '@nestjs/swagger'
import { AbstractFilter } from '@src/common/abstract/abstract.filter'
import { AssignmentEntity } from '../entities/assignment.entity'
import { FindManyOptions, ILike } from 'typeorm'
import { IsOptional, IsString, IsUUID } from 'class-validator'
import { OptionalStringField, OptionalUUIDField } from '@common/smart-docs'

export class AssignmentFilterDto extends AbstractFilter<AssignmentEntity> {
  @OptionalStringField({ description: 'Search in assignment title' })
  title_search?: string

  @OptionalUUIDField({ description: 'Filter by scheduled program ID' })
  scheduledProgramId?: string

  @OptionalUUIDField({ description: 'Filter by creator (instructor) ID' })
  createdById?: string

  constructor(partial: Partial<AssignmentFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<AssignmentEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.title_search) {
      where = { ...where, title: ILike(`%${this.title_search}%`) }
    }

    if (this.scheduledProgramId) {
      where = { ...where, scheduledProgramId: this.scheduledProgramId }
    }

    if (this.createdById) {
      where = { ...where, createdById: this.createdById }
    }

    return where
  }
}



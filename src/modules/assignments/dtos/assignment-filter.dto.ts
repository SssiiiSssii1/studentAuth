import { ApiPropertyOptional } from '@nestjs/swagger'
import { AbstractFilter } from '@src/common/abstract/abstract.filter'
import { AssignmentEntity } from '../entities/assignment.entity'
import { FindManyOptions, ILike } from 'typeorm'
import { IsOptional, IsString, IsUUID } from 'class-validator'

export class AssignmentFilterDto extends AbstractFilter<AssignmentEntity> {
  @ApiPropertyOptional({ description: 'Search in assignment title' })
  @IsOptional()
  @IsString()
  title_search?: string

  @ApiPropertyOptional({ description: 'Filter by scheduled program ID' })
  @IsOptional()
  @IsUUID()
  scheduledProgramId?: string

  @ApiPropertyOptional({ description: 'Filter by creator (instructor) ID' })
  @IsOptional()
  @IsUUID()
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



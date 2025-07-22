import { ApiProperty } from '@nestjs/swagger'
import { IsOptional, IsUUID } from 'class-validator'
import { FindManyOptions } from 'typeorm'
import { AbstractFilter } from '../../../common/abstract/abstract.filter'
import { SessionMaterialEntity } from '../entities/session-material.entity'

export class SessionMaterialFilterDto extends AbstractFilter<SessionMaterialEntity> {
  @ApiProperty({
    description: 'Filter by session ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  session_id?: string

  constructor(partial: Partial<SessionMaterialFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<SessionMaterialEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.session_id) {
      where = { ...where, session_id: this.session_id }
    }

    return where
  }
}

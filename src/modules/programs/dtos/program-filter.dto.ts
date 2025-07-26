import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator'
import { FindManyOptions, In, Like } from 'typeorm'
import { AbstractFilter } from '../../../common/abstract/abstract.filter'
import { ProgramLevel, ProgramStatus } from '../../../common/enums'
import { ProgramEntity } from '../entities/program.entity'

export class ProgramFilterDto extends AbstractFilter<ProgramEntity> {
  @ApiProperty({
    description: 'Search in program title',
    required: false,
  })
  @IsOptional()
  @IsString()
  title_search?: string

  @ApiProperty({
    description: 'Filter by program level',
    required: false,
    enum: ProgramLevel,
  })
  @IsOptional()
  @IsEnum(ProgramLevel)
  level?: ProgramLevel

  @ApiProperty({
    description: 'Filter by tag IDs',
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  tag_ids?: string[]

  @ApiProperty({
    description: 'Include programs with sessions',
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  has_sessions?: boolean

  @ApiProperty({
    description: 'Filter by program status',
    required: false,
    enum: ProgramStatus,
  })
  @IsOptional()
  @IsEnum(ProgramStatus)
  status?: ProgramStatus

  constructor(partial: Partial<ProgramFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<ProgramEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.title_search) {
      where = { ...where, title: Like(`%${this.title_search}%`) }
    }

    if (this.level) {
      where = { ...where, level: this.level }
    }

    if (this.tag_ids && this.tag_ids.length > 0) {
      where = { ...where, tags: { id: In(this.tag_ids) } }
    }

    if (this.status) {
      where = { ...where, status: this.status }
    }

    return where
  }
}

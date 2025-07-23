import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator'
import { FindManyOptions, Like } from 'typeorm'
import { AbstractFilter } from '../../../common/abstract/abstract.filter'
import { AnnouncementVisibility } from '../../../common/enums'
import { AnnouncementEntity } from '../entities/announcement.entity'

export class AnnouncementFilterDto extends AbstractFilter<AnnouncementEntity> {
  @ApiProperty({
    description: 'Search in announcement title',
    required: false,
  })
  @IsOptional()
  @IsString()
  title_search?: string

  @ApiProperty({
    description: 'Search in announcement message',
    required: false,
  })
  @IsOptional()
  @IsString()
  message_search?: string

  @ApiProperty({
    description: 'Filter by visibility level',
    required: false,
    enum: AnnouncementVisibility,
  })
  @IsOptional()
  @IsEnum(AnnouncementVisibility)
  visibility?: AnnouncementVisibility

  @ApiProperty({
    description: 'Filter by active status',
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  is_active?: boolean

  @ApiProperty({
    description: 'Filter by scheduled program ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  scheduled_program_id?: string

  constructor(partial: Partial<AnnouncementFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<AnnouncementEntity>['where'] {
    let where = super.toWhereClause() || {}

    if (this.title_search) {
      where = { ...where, title: Like(`%${this.title_search}%`) }
    }

    if (this.message_search) {
      where = { ...where, message: Like(`%${this.message_search}%`) }
    }

    if (this.visibility) {
      where = { ...where, visibility: this.visibility }
    }

    if (this.is_active !== undefined) {
      where = { ...where, is_active: this.is_active }
    }

    if (this.scheduled_program_id) {
      where = { ...where, scheduled_program_id: this.scheduled_program_id }
    }

    return where
  }
}

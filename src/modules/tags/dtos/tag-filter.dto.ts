import { AbstractFilter } from '@common/abstract'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'

export class TagFilterDto extends AbstractFilter<any> {
  @ApiPropertyOptional({
    example: 'Animation',
    description: 'Search in tag name',
  })
  @IsOptional()
  @IsString()
  name_search?: string

  constructor(partial: Partial<TagFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }
} 
import { AbstractFilter } from '@common/abstract'
import { ProgramLevel } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsArray, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator'

export class ProgramFilterDto extends AbstractFilter<any> {
  @ApiPropertyOptional({
    example: 'Blender',
    description: 'Search in program title',
  })
  @IsOptional()
  @IsString()
  title_search?: string

  @ApiPropertyOptional({
    enum: ProgramLevel,
    example: ProgramLevel.BEGINNER,
    description: 'Filter by program level',
  })
  @IsOptional()
  @IsEnum(ProgramLevel)
  level?: ProgramLevel

  @ApiPropertyOptional({
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'Filter by tag IDs',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  tag_ids?: string[]

  @ApiPropertyOptional({
    example: true,
    description: 'Include programs with sessions',
  })
  @IsOptional()
  has_sessions?: boolean

  constructor(partial: Partial<ProgramFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }
}

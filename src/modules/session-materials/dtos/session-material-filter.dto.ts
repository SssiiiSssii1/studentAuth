import { AbstractFilter } from '@common/abstract'
import { SessionMaterialType } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator'

export class SessionMaterialFilterDto extends AbstractFilter<any> {
  @ApiPropertyOptional({
    example: 'Blender',
    description: 'Search in material title',
  })
  @IsOptional()
  @IsString()
  title_search?: string

  @ApiPropertyOptional({
    enum: SessionMaterialType,
    example: SessionMaterialType.FILE,
    description: 'Filter by material type',
  })
  @IsOptional()
  @IsEnum(SessionMaterialType)
  type?: SessionMaterialType

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Filter by session ID',
  })
  @IsOptional()
  @IsUUID()
  session_id?: string

  constructor(partial: Partial<SessionMaterialFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }
} 
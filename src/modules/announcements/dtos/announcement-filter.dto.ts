import { AbstractFilter } from '@common/abstract'
import { AnnouncementVisibility } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsBoolean, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator'

export class AnnouncementFilterDto extends AbstractFilter<any> {
  @ApiPropertyOptional({
    example: 'Course',
    description: 'Search in announcement title',
  })
  @IsOptional()
  @IsString()
  title_search?: string

  @ApiPropertyOptional({
    example: 'update',
    description: 'Search in announcement message',
  })
  @IsOptional()
  @IsString()
  message_search?: string

  @ApiPropertyOptional({
    enum: AnnouncementVisibility,
    example: AnnouncementVisibility.PUBLIC,
    description: 'Filter by visibility level',
  })
  @IsOptional()
  @IsEnum(AnnouncementVisibility)
  visibility?: AnnouncementVisibility

  @ApiPropertyOptional({
    example: true,
    description: 'Filter by active status',
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Filter by scheduled program ID',
  })
  @IsOptional()
  @IsUUID()
  scheduled_program_id?: string

  constructor(partial: Partial<AnnouncementFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }
} 
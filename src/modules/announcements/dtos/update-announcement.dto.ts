import { AnnouncementVisibility } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator'

export class UpdateAnnouncementDto {
  @ApiPropertyOptional({
    example: 'Important Update: Course Schedule Change',
    description: 'Title of the announcement',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title?: string

  @ApiPropertyOptional({
    example: "Important update: Tomorrow's session will start 30 minutes late due to technical maintenance.",
    description: 'The announcement message content',
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  message?: string

  @ApiPropertyOptional({
    enum: AnnouncementVisibility,
    example: AnnouncementVisibility.PRIVATE,
    description: 'Visibility level of the announcement',
  })
  @IsOptional()
  @IsEnum(AnnouncementVisibility)
  visibility?: AnnouncementVisibility

  @ApiPropertyOptional({
    example: false,
    description: 'Whether the announcement is currently active/visible',
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean
} 
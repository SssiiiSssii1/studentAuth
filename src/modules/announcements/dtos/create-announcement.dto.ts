import { AnnouncementVisibility } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator'

export class CreateAnnouncementDto {
  @ApiProperty({
    example: 'Important Update: Course Schedule Change',
    description: 'Title of the announcement',
    maxLength: 255,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string

  @ApiProperty({
    example: "Important update: Tomorrow's session will start 30 minutes late due to technical maintenance.",
    description: 'The announcement message content',
  })
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  message: string

  @ApiProperty({
    enum: AnnouncementVisibility,
    example: AnnouncementVisibility.PUBLIC,
    description: 'Visibility level of the announcement',
  })
  @IsEnum(AnnouncementVisibility)
  visibility: AnnouncementVisibility

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the scheduled program this announcement belongs to',
  })
  @IsUUID()
  scheduled_program_id: string

  @ApiPropertyOptional({
    example: true,
    description: 'Whether the announcement is currently active/visible',
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean
} 
import { ProgramLevel } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator'

export class UpdateProgramDto {
  @ApiPropertyOptional({
    example: 'Advanced Blender Techniques',
    description: 'Program title',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title?: string

  @ApiPropertyOptional({
    example: 'Master advanced 3D modeling and animation techniques',
    description: 'Program description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string

  @ApiPropertyOptional({
    example:
      'This comprehensive course covers everything from basic modeling to advanced animation techniques, perfect for aspiring 3D artists.',
    description:
      'What this course is about - detailed explanation of course content and objectives',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  what_course_about?: string

  @ApiPropertyOptional({
    enum: ProgramLevel,
    example: ProgramLevel.ADVANCED,
    description: 'Program difficulty level',
  })
  @IsOptional()
  @IsEnum(ProgramLevel)
  level?: ProgramLevel

  @ApiPropertyOptional({
    example: 'https://example.com/new-thumbnail.jpg',
    description: 'Program thumbnail image URL',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  thumbnail?: string

  @ApiPropertyOptional({
    example: 'Blender',
    description: 'Software used in the program',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  software?: string

  @ApiPropertyOptional({
    example: 299.99,
    description: 'Price of the program in USD',
    type: 'number',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number

  @ApiPropertyOptional({
    example: 'https://example.com/course-card.jpg',
    description: 'URL to the course card photo',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  course_card_photo?: string

  @ApiPropertyOptional({
    example: 'https://example.com/course-details.gif',
    description: 'URL to the course details GIF',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  course_details_gif?: string

  @ApiPropertyOptional({
    example: 'https://example.com/preview-video.mp4',
    description: 'URL to the preview video',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  preview_video?: string

  @ApiPropertyOptional({
    type: [String],
    example: ['456e7890-e89b-12d3-a456-426614174001'],
    description: 'Array of tag IDs to associate with the program',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  tag_ids?: string[]
}

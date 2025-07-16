import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator'

export class UpdateProgramDetailsDto {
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

  @ApiProperty({
    example: 'Blender',
    description: 'Software used in the program',
    maxLength: 255,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  software: string

  @ApiProperty({
    example: 299.99,
    description: 'Price of the program in USD',
    type: 'number',
  })
  @IsNumber()
  @Min(0)
  price: number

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
}

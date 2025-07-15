import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsDecimal,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  IsNumber,
  Min,
} from 'class-validator'

export class UpdateProgramDetailsDto {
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
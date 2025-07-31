import { ApiProperty } from '@nestjs/swagger'
import { ProgramLevel, ProgramStatus } from '@common/enums'

/**
 * Schema class for Swagger documentation of ProgramResponse
 */
export class ProgramResponseSchema {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Program unique identifier',
  })
  id: string

  @ApiProperty({
    example: 'Advanced 3D Animation Course',
    description: 'Title of the program',
  })
  title: string

  @ApiProperty({
    example: 'Learn professional 3D animation techniques using industry-standard software.',
    description: 'Detailed description of the program',
    required: false,
  })
  description?: string

  @ApiProperty({
    example: 'This comprehensive course covers everything from basic modeling to advanced animation techniques, perfect for aspiring 3D artists.',
    description: 'What this course is about - detailed explanation of course content and objectives',
    required: false,
  })
  what_course_about?: string

  @ApiProperty({
    example: 'Blender',
    description: 'Software used in the program',
    required: false,
  })
  software?: string

  @ApiProperty({
    example: ProgramLevel.ADVANCED,
    description: 'Difficulty level of the program',
    enum: ProgramLevel,
    required: false,
  })
  level?: ProgramLevel

  @ApiProperty({
    example: 'https://example.com/course-card.jpg',
    description: 'URL to the course card photo',
    required: false,
  })
  course_card_photo?: string

  @ApiProperty({
    example: 'https://example.com/course-details.gif',
    description: 'URL to the course details GIF',
    required: false,
  })
  course_details_gif?: string

  @ApiProperty({
    example: 'https://example.com/preview-video.mp4',
    description: 'URL to the preview video',
    required: false,
  })
  preview_video?: string

  @ApiProperty({
    example: 299.99,
    description: 'Price of the program in USD',
    required: false,
  })
  price?: number

  @ApiProperty({
    example: ProgramStatus.INCOMPLETE,
    description: 'Current status of the program (complete/incomplete)',
    enum: ProgramStatus,
  })
  status: ProgramStatus

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the program was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-16T14:20:00Z',
    description: 'When the program was last updated',
  })
  updated_at: Date
}
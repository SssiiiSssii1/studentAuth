import { ApiProperty } from '@nestjs/swagger'

/**
 * Schema class for Swagger documentation of SessionResponse
 */
export class SessionResponseSchema {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Session unique identifier',
  })
  id: string

  @ApiProperty({
    example: 1,
    description: 'Sequential number of the session within the program',
  })
  session_number: number

  @ApiProperty({
    example: 'Introduction to Blender Interface',
    description: 'Title of the session',
  })
  title: string

  @ApiProperty({
    example: 'Learn the basics of Blender interface and navigation tools.',
    description: 'Detailed description of the session content',
    required: false,
  })
  description?: string

  @ApiProperty({
    example: 'https://example.com/session-thumbnail.jpg',
    description: 'URL to the session thumbnail image',
    required: false,
  })
  thumbnail?: string

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the program this session belongs to',
  })
  program_id: string

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the session was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-16T14:20:00Z',
    description: 'When the session was last updated',
  })
  updated_at: Date
}
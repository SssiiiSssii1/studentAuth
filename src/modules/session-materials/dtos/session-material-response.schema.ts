import { ApiProperty } from '@nestjs/swagger'

/**
 * Video item interface for JSONB storage
 */
export class VideoItemSchema {
  @ApiProperty({
    example: 'Introduction to 3D Modeling',
    description: 'Title of the video',
  })
  title: string

  @ApiProperty({
    example: 'https://example.com/video.mp4',
    description: 'URL to the video file',
  })
  video_url: string
}

/**
 * Link item interface for JSONB storage
 */
export class LinkItemSchema {
  @ApiProperty({
    example: 'Blender Official Documentation',
    description: 'Title of the link',
  })
  title: string

  @ApiProperty({
    example: 'https://docs.blender.org/',
    description: 'URL of the external link',
  })
  link_url: string
}

/**
 * File item interface for JSONB storage
 */
export class FileItemSchema {
  @ApiProperty({
    example: 'Session Notes.pdf',
    description: 'Title of the file',
  })
  title: string

  @ApiProperty({
    example: 'https://example.com/files/session-notes.pdf',
    description: 'URL to the file',
  })
  file_url: string
}

/**
 * Schema class for Swagger documentation of SessionMaterialResponse
 */
export class SessionMaterialResponseSchema {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Session material unique identifier',
  })
  id: string

  @ApiProperty({
    type: [FileItemSchema],
    description: 'Array of downloadable files for the session',
    required: false,
  })
  files?: FileItemSchema[]

  @ApiProperty({
    type: [VideoItemSchema],
    description: 'Array of videos for the session',
    required: false,
  })
  videos?: VideoItemSchema[]

  @ApiProperty({
    type: [LinkItemSchema],
    description: 'Array of external links for the session',
    required: false,
  })
  links?: LinkItemSchema[]

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the session this material belongs to',
  })
  session_id: string

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the session material was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-16T14:20:00Z',
    description: 'When the session material was last updated',
  })
  updated_at: Date
}
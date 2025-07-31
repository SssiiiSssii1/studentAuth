import { ApiProperty } from '@nestjs/swagger'
import { AnnouncementVisibility } from '@common/enums'

/**
 * Schema class for Swagger documentation of AnnouncementResponse
 */
export class AnnouncementResponseSchema {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Announcement unique identifier',
  })
  id: string

  @ApiProperty({
    example: 'Important Update: Course Schedule Change',
    description: 'Title of the announcement',
  })
  title: string

  @ApiProperty({
    example: "Important update: Tomorrow's session will start 30 minutes late due to technical maintenance.",
    description: 'The announcement message content',
  })
  message: string

  @ApiProperty({
    example: AnnouncementVisibility.PUBLIC,
    description: 'Visibility level of the announcement',
    enum: AnnouncementVisibility,
  })
  visibility: AnnouncementVisibility

  @ApiProperty({
    example: true,
    description: 'Whether the announcement is currently active/visible',
  })
  is_active: boolean

  @ApiProperty({
    example: '456e7890-e89b-12d3-a456-426614174000',
    description: 'ID of the scheduled program this announcement belongs to',
  })
  scheduled_program_id: string

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the announcement was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-16T14:20:00Z',
    description: 'When the announcement was last updated',
  })
  updated_at: Date
}
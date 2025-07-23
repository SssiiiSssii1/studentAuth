import { ApiProperty } from '@nestjs/swagger'
import { ProgramStatus } from '../../../common/enums'

export class ProgramSummaryDto {
  @ApiProperty({
    example: '01982ccf-ed17-73ef-8bbf-52ca0203861b',
    description: 'Program ID',
  })
  id: string

  @ApiProperty({
    example: '2025-07-21T11:48:00.921Z',
    description: 'Creation date',
  })
  created_at: Date

  @ApiProperty({
    example: 'Blender 3D Modeling Fundamentals',
    description: 'Program title',
  })
  title: string

  @ApiProperty({
    example: '299.99',
    description: 'Program price',
  })
  price: string

  @ApiProperty({
    example: ProgramStatus.INCOMPLETE,
    description: 'Program status',
    enum: ProgramStatus,
  })
  status: ProgramStatus

  @ApiProperty({
    example: 3,
    description: 'Total number of sessions in the program',
  })
  total_sessions: number
}

export class SessionSummaryDto {
  @ApiProperty({
    example: '01982cd1-2bbb-7401-a492-94208c913e5e',
    description: 'Session ID',
  })
  id: string

  @ApiProperty({
    example: '2025-07-21T11:49:22.493Z',
    description: 'Session creation date',
  })
  created_at: Date

  @ApiProperty({
    example: 1,
    description: 'Session number in sequence',
  })
  session_number: number

  @ApiProperty({
    example: 'Introduction to Blender Interface',
    description: 'Session title',
  })
  title: string

  @ApiProperty({
    example: 2,
    description: 'Total number of materials (files) in the session',
  })
  total_materials: number
}

export class TagSummaryDto {
  @ApiProperty({
    example: '019826d5-9e0a-73fb-a7eb-e75e480f0c38',
    description: 'Tag ID',
  })
  id: string

  @ApiProperty({
    example: 'Animation',
    description: 'Tag name',
  })
  name: string
}

export class ProgramDetailDto {
  @ApiProperty({
    example: '01982ccf-ed17-73ef-8bbf-52ca0203861b',
    description: 'Program ID',
  })
  id: string

  @ApiProperty({
    example: '2025-07-21T11:48:00.921Z',
    description: 'Creation date',
  })
  created_at: Date

  @ApiProperty({
    example: '2025-07-21T11:51:28.666Z',
    description: 'Last update date',
  })
  updated_at: Date

  @ApiProperty({
    example: null,
    description: 'Deletion date if soft deleted',
  })
  deleted_at: Date | null

  @ApiProperty({
    example: 'Blender 3D Modeling Fundamentals',
    description: 'Program title',
  })
  title: string

  @ApiProperty({
    example: 'Learn the fundamentals of 3D modeling using Blender software',
    description: 'Program description',
  })
  description: string

  @ApiProperty({
    example:
      'This comprehensive course covers everything from basic modeling to advanced animation techniques, perfect for aspiring 3D artists.',
    description: 'What the course is about',
  })
  what_course_about: string

  @ApiProperty({
    example: 'Blender',
    description: 'Software used in the program',
  })
  software: string

  @ApiProperty({
    example: 'beginner',
    description: 'Program difficulty level',
  })
  level: string

  @ApiProperty({
    example: 'https://example.com/course-card.jpg',
    description: 'Course card photo URL with signed URL',
  })
  course_card_photo: string | null

  @ApiProperty({
    example: 'https://example.com/course-details.gif',
    description: 'Course details GIF URL with signed URL',
  })
  course_details_gif: string | null

  @ApiProperty({
    example: 'https://example.com/preview-video.mp4',
    description: 'Preview video URL',
  })
  preview_video: string | null

  @ApiProperty({
    example: '299.99',
    description: 'Program price',
  })
  price: string

  @ApiProperty({
    example: ProgramStatus.INCOMPLETE,
    description: 'Program status',
    enum: ProgramStatus,
  })
  status: ProgramStatus

  @ApiProperty({
    type: [TagSummaryDto],
    description: 'Program tags',
  })
  tags: TagSummaryDto[]

  @ApiProperty({
    type: [SessionSummaryDto],
    description: 'Program sessions with material counts',
  })
  sessions: SessionSummaryDto[]
}

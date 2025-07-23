import { ApiProperty } from '@nestjs/swagger'
import { ScheduledProgramStatus } from '@common/enums'

export class ProgramBasicInfoDto {
  @ApiProperty({
    example: '01982ccf-ed17-73ef-8bbf-52ca0203861b',
    description: 'Program ID',
  })
  id: string

  @ApiProperty({
    example: 'Blender 3D Modeling Fundamentals',
    description: 'Program title',
  })
  title: string

  @ApiProperty({
    example: 'beginner',
    description: 'Program difficulty level',
  })
  level: string

  @ApiProperty({
    example: 'Blender',
    description: 'Software used in the program',
  })
  software: string

  @ApiProperty({
    example: 'images/course-card.jpg',
    description: 'Course card photo path',
  })
  course_card_photo: string | null
}

export class InstructorBasicInfoDto {
  @ApiProperty({
    example: '01982cca-c4be-74eb-a913-1c57a83893c9',
    description: 'Instructor ID',
  })
  id: string

  @ApiProperty({
    example: 'John Smith',
    description: 'Instructor name',
  })
  name: string
}

export class ScheduledProgramSummaryDto {
  @ApiProperty({
    example: '01983108-b776-70ae-b2c2-1695113950ab',
    description: 'Scheduled program ID',
  })
  id: string

  @ApiProperty({
    example: '2025-07-22T07:45:00.000Z',
    description: 'Start date of the scheduled program',
  })
  start_date: Date

  @ApiProperty({
    example: '2025-07-29T18:00:00.000Z',
    description: 'End date of the scheduled program',
  })
  end_date: Date

  @ApiProperty({
    example: 15.5,
    description: 'Discount percentage',
  })
  discount: number

  @ApiProperty({
    example: ScheduledProgramStatus.DRAFT,
    description: 'Current status',
    enum: ScheduledProgramStatus,
  })
  status: ScheduledProgramStatus

  @ApiProperty({
    type: ProgramBasicInfoDto,
    description: 'Basic program information',
  })
  program: ProgramBasicInfoDto

  @ApiProperty({
    type: [InstructorBasicInfoDto],
    description: 'Assigned instructors',
  })
  instructors: InstructorBasicInfoDto[]

  @ApiProperty({
    example: 299.99,
    description: 'Original price',
  })
  original_price: number

  @ApiProperty({
    example: 253.49,
    description: 'Price after discount',
  })
  discounted_price: number

  @ApiProperty({
    example: 46.5,
    description: 'Discount amount',
  })
  discount_amount: number

  @ApiProperty({
    example: true,
    description: 'Whether discount is applied',
  })
  has_discount: boolean

  @ApiProperty({
    example: 5,
    description: 'Total number of scheduled sessions',
  })
  total_sessions: number

  @ApiProperty({
    example: 3,
    description: 'Number of scheduled sessions',
  })
  scheduled_sessions_count: number

  @ApiProperty({
    example: 2,
    description: 'Number of not scheduled sessions',
  })
  not_scheduled_sessions_count: number

  @ApiProperty({
    example: '2025-07-22T07:28:31.584Z',
    description: 'Creation timestamp',
  })
  created_at: Date

  @ApiProperty({
    example: '2025-07-22T07:28:31.584Z',
    description: 'Last update timestamp',
  })
  updated_at: Date
} 
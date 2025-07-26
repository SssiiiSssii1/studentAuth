import { ScheduledProgramStatus, ScheduledSessionStatus } from '@common/enums'
import { ApiProperty } from '@nestjs/swagger'

export class SessionBasicInfoDto {
  @ApiProperty({
    example: '01982cd1-2bbb-7401-a492-94208c913e5e',
    description: 'Session ID',
  })
  id: string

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
}

export class ScheduledProgramSessionDetailDto {
  @ApiProperty({
    example: '01983108-b789-729e-bdb2-6ed33645d73d',
    description: 'Scheduled session ID',
  })
  id: string

  @ApiProperty({
    example: '2025-07-23T10:00:00.000Z',
    description: 'Scheduled date and time',
  })
  scheduled_date: Date | null

  @ApiProperty({
    example: '10:00:00',
    description: 'Start time',
  })
  start_time: string | null

  @ApiProperty({
    example: '12:00:00',
    description: 'End time',
  })
  end_time: string | null

  @ApiProperty({
    example: ScheduledSessionStatus.SCHEDULED,
    description: 'Session status',
    enum: ScheduledSessionStatus,
  })
  status: ScheduledSessionStatus

  @ApiProperty({
    example: true,
    description: 'Whether this session is selected/included in the scheduled program',
  })
  is_selected: boolean

  @ApiProperty({
    example: '01982cd1-2bbb-7401-a492-94208c913e5e',
    description: 'Session ID',
  })
  session_id: string

  @ApiProperty({
    example: 1,
    description: 'Session number in sequence',
  })
  session_number: number

  @ApiProperty({
    example: 'Introduction to Blender Interface',
    description: 'Session title',
  })
  session_title: string
}

export class ProgramDetailInfoDto {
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
    example: '299.99',
    description: 'Program price',
  })
  price: string
}

export class InstructorDetailInfoDto {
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

export class ScheduledProgramDetailDto {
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
    example: '01982ccf-ed17-73ef-8bbf-52ca0203861b',
    description: 'Program ID',
  })
  program_id: string

  @ApiProperty({
    example: 'Blender 3D Modeling Fundamentals',
    description: 'Program title',
  })
  program_title: string

  @ApiProperty({
    example: '299.99',
    description: 'Program price',
  })
  program_price: string

  @ApiProperty({
    type: [InstructorDetailInfoDto],
    description: 'Assigned instructors with details',
  })
  instructors: InstructorDetailInfoDto[]

  @ApiProperty({
    type: [ScheduledProgramSessionDetailDto],
    description: 'Scheduled sessions with details',
  })
  scheduled_sessions: ScheduledProgramSessionDetailDto[]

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
    example: '2025-07-22T07:28:31.584Z',
    description: 'Creation timestamp',
  })
  created_at: Date

  @ApiProperty({
    example: '2025-07-22T07:28:31.584Z',
    description: 'Last update timestamp',
  })
  updated_at: Date

  @ApiProperty({
    example: null,
    description: 'Deletion timestamp if soft deleted',
  })
  deleted_at: Date | null
}

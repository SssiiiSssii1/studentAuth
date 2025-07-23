import { ApiProperty } from '@nestjs/swagger'
import { ScheduledSessionStatus, ScheduledProgramStatus } from '@common/enums'

export class ScheduledProgramBasicDto {
  @ApiProperty({
    example: '01983108-b776-70ae-b2c2-1695113950ab',
    description: 'Scheduled program ID',
  })
  id: string

  @ApiProperty({
    example: '2025-07-22T07:45:00.000Z',
    description: 'Start date',
  })
  start_date: Date

  @ApiProperty({
    example: '2025-07-29T18:00:00.000Z',
    description: 'End date',
  })
  end_date: Date

  @ApiProperty({
    example: ScheduledProgramStatus.DRAFT,
    description: 'Status',
    enum: ScheduledProgramStatus,
  })
  status: ScheduledProgramStatus

  @ApiProperty({
    example: 'Blender 3D Modeling Fundamentals',
    description: 'Program title',
  })
  program_title: string

  @ApiProperty({
    example: 'beginner',
    description: 'Program level',
  })
  program_level: string
}

export class SessionBasicDto {
  @ApiProperty({
    example: '01982cd1-2bbb-7401-a492-94208c913e5e',
    description: 'Session ID',
  })
  id: string

  @ApiProperty({
    example: 1,
    description: 'Session number',
  })
  session_number: number

  @ApiProperty({
    example: 'Introduction to Blender Interface',
    description: 'Session title',
  })
  title: string

  @ApiProperty({
    example: 'images/session-thumbnail.jpg',
    description: 'Session thumbnail',
  })
  thumbnail: string | null
}

export class ScheduledSessionSummaryDto {
  @ApiProperty({
    example: '01983108-b789-729e-bdb2-6ed33645d73d',
    description: 'Scheduled session ID',
  })
  id: string

  @ApiProperty({
    example: '2025-07-23T10:00:00.000Z',
    description: 'Scheduled date',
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
    type: ScheduledProgramBasicDto,
    description: 'Basic scheduled program info',
  })
  scheduled_program: ScheduledProgramBasicDto

  @ApiProperty({
    type: SessionBasicDto,
    description: 'Basic session info',
  })
  session: SessionBasicDto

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

export class ScheduledSessionDetailDto {
  @ApiProperty({
    example: '01983108-b789-729e-bdb2-6ed33645d73d',
    description: 'Scheduled session ID',
  })
  id: string

  @ApiProperty({
    example: '2025-07-23T10:00:00.000Z',
    description: 'Scheduled date',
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
    type: ScheduledProgramBasicDto,
    description: 'Scheduled program details',
  })
  scheduled_program: ScheduledProgramBasicDto

  @ApiProperty({
    type: SessionBasicDto,
    description: 'Session details',
  })
  session: SessionBasicDto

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
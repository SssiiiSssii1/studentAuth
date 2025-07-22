import { ApiProperty } from '@nestjs/swagger'
import { Column, Entity, Index, JoinColumn, ManyToOne, RelationId } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'
import { ScheduledSessionStatus } from '../../../common/enums/scheduled-session-status.enum'
import { ScheduledProgramEntity } from '../../scheduled-programs/entities/scheduled-program.entity'
import { SessionEntity } from '../../sessions/entities/session.entity'

@Entity('scheduled_sessions')
@Index(['scheduled_date', 'start_time', 'end_time'], { unique: false })
export class ScheduledSessionEntity extends AbstractEntity {
  @ApiProperty({
    example: '2024-01-20T10:00:00Z',
    description: 'Date and time when the session is scheduled',
    required: false,
  })
  @Column({ type: 'timestamptz', nullable: true })
  scheduled_date: Date | null

  @ApiProperty({
    example: '10:00:00',
    description: 'Start time of the session (UTC)',
    required: false,
  })
  @Column({ type: 'time', nullable: true })
  start_time: string | null

  @ApiProperty({
    example: '12:00:00',
    description: 'End time of the session (UTC)',
    required: false,
  })
  @Column({ type: 'time', nullable: true })
  end_time: string | null

  @ApiProperty({
    example: ScheduledSessionStatus.SCHEDULED,
    description: 'Current status of the scheduled session',
    enum: ScheduledSessionStatus,
  })
  @Column({
    type: 'enum',
    enum: ScheduledSessionStatus,
    nullable: false,
    default: ScheduledSessionStatus.NOT_SCHEDULED,
  })
  status: ScheduledSessionStatus

  @ApiProperty({
    example: true,
    description: 'Whether this session is selected/included in the scheduled program',
  })
  @Column({ type: 'boolean', default: false })
  is_selected: boolean

  @ApiProperty({
    type: () => ScheduledProgramEntity,
    description: 'The scheduled program this session belongs to',
  })
  @ManyToOne(() => ScheduledProgramEntity)
  @JoinColumn({ name: 'scheduled_program_id' })
  scheduled_program: ScheduledProgramEntity

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the scheduled program',
  })
  @RelationId((scheduledSession: ScheduledSessionEntity) => scheduledSession.scheduled_program)
  scheduled_program_id: string

  @ApiProperty({
    type: () => SessionEntity,
    description: 'The base session being scheduled',
  })
  @ManyToOne(() => SessionEntity)
  @JoinColumn({ name: 'session_id' })
  session: SessionEntity

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the base session',
  })
  @RelationId((scheduledSession: ScheduledSessionEntity) => scheduledSession.session)
  session_id: string
}

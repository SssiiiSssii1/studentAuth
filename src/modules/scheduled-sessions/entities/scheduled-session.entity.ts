import { Column, Entity, Index, JoinColumn, ManyToOne, RelationId } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'
import { ScheduledSessionStatus } from '../../../common/enums/scheduled-session-status.enum'
import { ScheduledProgramEntity } from '../../scheduled-programs/entities/scheduled-program.entity'
import { SessionEntity } from '../../sessions/entities/session.entity'

@Entity('scheduled_sessions')
@Index(['scheduled_date', 'start_time', 'end_time'], { unique: false })
export class ScheduledSessionEntity extends AbstractEntity {
  @Column({ type: 'timestamptz', nullable: true })
  scheduled_date: Date | null

  @Column({ type: 'time', nullable: true })
  start_time: string | null

  @Column({ type: 'time', nullable: true })
  end_time: string | null

  @Column({
    type: 'enum',
    enum: ScheduledSessionStatus,
    nullable: false,
    default: ScheduledSessionStatus.NOT_SCHEDULED,
  })
  status: ScheduledSessionStatus

  @Column({ type: 'boolean', default: false })
  is_selected: boolean

  @ManyToOne(() => ScheduledProgramEntity)
  @JoinColumn({ name: 'scheduled_program_id' })
  scheduled_program: ScheduledProgramEntity

  @RelationId((scheduledSession: ScheduledSessionEntity) => scheduledSession.scheduled_program)
  scheduled_program_id: string

  @ManyToOne(() => SessionEntity)
  @JoinColumn({ name: 'session_id' })
  session: SessionEntity

  @RelationId((scheduledSession: ScheduledSessionEntity) => scheduledSession.session)
  session_id: string
}

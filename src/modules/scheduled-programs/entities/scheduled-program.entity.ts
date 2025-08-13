import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, RelationId } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'
import { ScheduledProgramStatus } from '../../../common/enums/scheduled-program-status.enum'
import { ManagementEntity } from '../../management/entities/management.entity'
import { ProgramEntity } from '../../programs/entities/program.entity'
import { ScheduledSessionEntity } from '../../scheduled-sessions/entities/scheduled-session.entity'
import { AssignmentEntity } from '@src/modules/assignments/entities/assignment.entity'
import { StudentEntity } from '@src/modules/students/entities/student.entity'

@Entity('scheduled_programs')
export class ScheduledProgramEntity extends AbstractEntity {
  @Column({ type: 'timestamptz', nullable: false })
  start_date: Date

  @Column({ type: 'timestamptz', nullable: false })
  end_date: Date

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.0 })
  discount: number

  @Column({
    type: 'enum',
    enum: ScheduledProgramStatus,
    nullable: false,
    default: ScheduledProgramStatus.DRAFT,
  })
  status: ScheduledProgramStatus

  @ManyToOne(() => ProgramEntity)
  @JoinColumn({ name: 'program_id' })
  program: ProgramEntity

  @RelationId((scheduledProgram: ScheduledProgramEntity) => scheduledProgram.program)
  program_id: string

  @ManyToMany(() => ManagementEntity)
  @JoinTable({
    name: 'scheduled_program_instructors',
    joinColumn: { name: 'scheduled_program_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'instructor_id', referencedColumnName: 'id' },
  })
  instructors: ManagementEntity[]

  @OneToMany(() => ScheduledSessionEntity, scheduledSession => scheduledSession.scheduled_program)
  scheduled_sessions: ScheduledSessionEntity[]

  @OneToMany(() => AssignmentEntity, assignment => assignment.scheduledProgram)
  assignments: AssignmentEntity[];



}

import { ApiProperty } from '@nestjs/swagger'
import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, RelationId } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'
import { ScheduledProgramStatus } from '../../../common/enums/scheduled-program-status.enum'
import { InstructorEntity } from '../../instructors/entities/instructor.entity'
import { ProgramEntity } from '../../programs/entities/program.entity'
import { ScheduledSessionEntity } from '../../scheduled-sessions/entities/scheduled-session.entity'
import { AssignmentEntity } from '@src/modules/assignments/entities/assignment.entity'
import { StudentEntity } from '@src/modules/students/entities/student.entity'

@Entity('scheduled_programs')
export class ScheduledProgramEntity extends AbstractEntity {
  @ApiProperty({
    example: '2024-01-15T09:00:00Z',
    description: 'Start date and time of the scheduled program',
  })
  @Column({ type: 'timestamptz', nullable: false })
  start_date: Date

  @ApiProperty({
    example: '2024-03-15T18:00:00Z',
    description: 'End date and time of the scheduled program',
  })
  @Column({ type: 'timestamptz', nullable: false })
  end_date: Date

  @ApiProperty({
    example: 15.5,
    description: 'Discount percentage (0-100)',
    minimum: 0,
    maximum: 100,
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.0 })
  discount: number

  @ApiProperty({
    example: ScheduledProgramStatus.ACTIVE,
    description: 'Current status of the scheduled program',
    enum: ScheduledProgramStatus,
  })
  @Column({
    type: 'enum',
    enum: ScheduledProgramStatus,
    nullable: false,
    default: ScheduledProgramStatus.DRAFT,
  })
  status: ScheduledProgramStatus

  @ApiProperty({
    type: () => ProgramEntity,
    description: 'The base program being scheduled',
  })
  @ManyToOne(() => ProgramEntity)
  @JoinColumn({ name: 'program_id' })
  program: ProgramEntity

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the base program',
  })
  @RelationId((scheduledProgram: ScheduledProgramEntity) => scheduledProgram.program)
  program_id: string

  @ApiProperty({
    type: () => [InstructorEntity],
    description: 'Instructors assigned to this scheduled program',
  })
  @ManyToMany(() => InstructorEntity)
  @JoinTable({
    name: 'scheduled_program_instructors',
    joinColumn: { name: 'scheduled_program_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'instructor_id', referencedColumnName: 'id' },
  })
  instructors: InstructorEntity[]

  @ApiProperty({
    type: () => [ScheduledSessionEntity],
    description: 'Scheduled sessions for this program',
  })
  @OneToMany(() => ScheduledSessionEntity, scheduledSession => scheduledSession.scheduled_program)
  scheduled_sessions: ScheduledSessionEntity[]

  @OneToMany(() => AssignmentEntity, assignment => assignment.scheduledProgram)
  assignments: AssignmentEntity[];



}

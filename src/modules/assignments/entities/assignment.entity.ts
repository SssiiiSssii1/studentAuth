import { AbstractEntity } from '@src/common'
import { AssignmentSubmissionEntity } from '@src/modules/assignment-submissions/entities/assignment-submission.entity'
import { GradesEntity } from '@src/modules/grades/entities/grades.entity'
import { ManagementEntity } from '@src/modules/management/entities/management.entity'
import { ScheduledProgramEntity } from '@src/modules/scheduled-programs/entities/scheduled-program.entity'
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, RelationId } from 'typeorm'

@Entity('assignments')
export class AssignmentEntity extends AbstractEntity {
    @Column({ unique: true })
    title: string

    @Column({ type: 'text' })
    requirements: string

    @Column({ type: 'timestamp' })
    endDate: Date

    @Column({ type: 'timestamp' })
    startDate: Date

    @ManyToOne(() => ScheduledProgramEntity, scheduledProgram => scheduledProgram.assignments, {
        nullable: false,
    })
    @JoinColumn({ name: 'scheduledProgramId' })
    scheduledProgram: ScheduledProgramEntity

    @RelationId((assignment: AssignmentEntity) => assignment.scheduledProgram)
    scheduledProgramId: string

    @ManyToOne(() => ManagementEntity, { nullable: false })
    @JoinColumn({ name: 'createdById' })
    createdBy: ManagementEntity

    @RelationId((assignment: AssignmentEntity) => assignment.createdBy)
    createdById: string

    @OneToMany(() => GradesEntity, grade => grade.assignment)
    grades: GradesEntity[]

    @OneToMany(() => AssignmentSubmissionEntity, submission => submission.assignment)
    submissions: AssignmentSubmissionEntity[]
}

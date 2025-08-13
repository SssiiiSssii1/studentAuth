import { AssignmentEntity } from '@src/modules/assignments/entities/assignment.entity'
import { StudentEntity } from '@src/modules/students/entities/student.entity'
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'

@Entity('assignment_submission')
export class AssignmentSubmissionEntity extends AbstractEntity {
    @Column({ type: 'uuid', nullable: false })
    assignment_id: string

    @ManyToOne(() => AssignmentEntity, assignment => assignment.submissions, { nullable: false })
    @JoinColumn({ name: 'assignment_id' })
    assignment: AssignmentEntity

    @Column({ type: 'uuid', nullable: false })
    student_id: string

    @ManyToOne(() => StudentEntity, student => student.submissions, { nullable: false })
    @JoinColumn({ name: 'student_id' })
    student: StudentEntity

    @Column({ type: 'jsonb', nullable: true })
    submission_files?: any[]

    @Column({ type: 'timestamptz', nullable: false })
    submitted_at: Date

    @Column({ type: 'text', nullable: true })
    comment?: string
}

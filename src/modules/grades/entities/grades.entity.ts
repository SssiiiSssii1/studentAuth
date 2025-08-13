import { AbstractEntity } from '@src/common'
import { AssignmentEntity } from '@src/modules/assignments/entities/assignment.entity'
import { ManagementEntity } from '@src/modules/management/entities/management.entity'
import { StudentEntity } from '@src/modules/students/entities/student.entity'
import { Column, Entity, JoinColumn, ManyToOne, RelationId } from 'typeorm'

@Entity('grades')
export class GradesEntity extends AbstractEntity {
    @Column('int')
    gradePercentage: number

    @Column()
    feedback: string

    @Column({ default: 'not-submitted' })
    status: string

    @ManyToOne(() => AssignmentEntity, assignment => assignment.grades, { nullable: false })
    @JoinColumn({ name: 'assignmentId' })
    assignment: AssignmentEntity

    @RelationId((grade: GradesEntity) => grade.assignment)
    assignmentId: string

    @ManyToOne(() => StudentEntity, student => student.grades, { nullable: false })
    @JoinColumn({ name: 'studentId' })
    student: StudentEntity

    @RelationId((grade: GradesEntity) => grade.student)
    studentId: string

    @ManyToOne(() => ManagementEntity, { nullable: false })
    @JoinColumn({ name: 'gradedById' })
    gradedBy: ManagementEntity

    @RelationId((grade: GradesEntity) => grade.gradedBy)
    gradedById: string

    @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    gradeAt: Date
}

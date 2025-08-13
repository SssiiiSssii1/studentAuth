import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { AbstractEntity } from '@src/common'
import { AssignmentSubmissionEntity } from '@src/modules/assignment-submissions/entities/assignment-submission.entity'
import { GradesEntity } from '@src/modules/grades/entities/grades.entity'
import { InstructorEntity } from '@src/modules/instructors/entities/instructor.entity'
import { ScheduledProgramEntity } from '@src/modules/scheduled-programs/entities/scheduled-program.entity'
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, RelationId } from 'typeorm'

@Entity('assignments')
export class AssignmentEntity extends AbstractEntity {
    @ApiProperty({
        example: 'Final Project Assignment',
        description: 'Title of the assignment',
    })
    @Column({ unique: true })
    title: string

    @ApiProperty({
        example: 'Must include user authentication, database integration, and responsive design',
        description: 'Specific requirements and criteria for the assignment',
    })
    @Column({ type: 'text' })
    requirements: string

    @ApiProperty({
        example: '2024-01-15T23:59:59.000Z',
        description: 'Assignment due date and time',
    })
    @Column({ type: 'timestamp' })
    endDate: Date

    @ApiProperty({
        example: '2024-01-01T00:00:00.000Z',
        description: 'Assignment start date and time',
    })
    @Column({ type: 'timestamp' })
    startDate: Date

    @ApiPropertyOptional({
        description: 'Scheduled program this assignment belongs to',
        type: () => ScheduledProgramEntity,
    })
    @ManyToOne(() => ScheduledProgramEntity, scheduledProgram => scheduledProgram.assignments, {
        nullable: false,
    })
    @JoinColumn({ name: 'scheduledProgramId' })
    scheduledProgram: ScheduledProgramEntity

    @RelationId((assignment: AssignmentEntity) => assignment.scheduledProgram)
    scheduledProgramId: string

    @ApiPropertyOptional({
        description: 'Instructor who created this assignment',
        type: () => InstructorEntity,
    })
    @ManyToOne(() => InstructorEntity, instructor => instructor.assignments, { nullable: false })
    @JoinColumn({ name: 'createdById' })
    createdBy: InstructorEntity

    @ApiProperty({
        example: 'instructor-uuid-123',
        description: 'ID of the instructor who created the assignment',
    })
    @RelationId((assignment: AssignmentEntity) => assignment.createdBy)
    createdById: string

    @ApiPropertyOptional({
        description: 'Grades associated with this assignment',
        type: () => [GradesEntity],
    })
    @OneToMany(() => GradesEntity, grade => grade.assignment)
    grades: GradesEntity[]

    @ApiPropertyOptional({
        description: 'Submissions for this assignment',
        type: () => [AssignmentSubmissionEntity],
    })
    @OneToMany(() => AssignmentSubmissionEntity, submission => submission.assignment)
    submissions: AssignmentSubmissionEntity[]
}

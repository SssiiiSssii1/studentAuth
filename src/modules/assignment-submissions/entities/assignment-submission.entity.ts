import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { AssignmentEntity } from '@src/modules/assignments/entities/assignment.entity'
import { StudentEntity } from '@src/modules/students/entities/student.entity'
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'

@Entity('assignment_submission')
export class AssignmentSubmissionEntity extends AbstractEntity {
    @ApiProperty({
        example: 'assignment-uuid-123',
        description: 'ID of the assignment this submission belongs to',
    })
    @Column({ type: 'uuid', nullable: false })
    assignment_id: string

    @ApiPropertyOptional({
        description: 'Assignment this submission belongs to',
        type: () => AssignmentEntity,
    })
    @ManyToOne(() => AssignmentEntity, assignment => assignment.submissions, { nullable: false })
    @JoinColumn({ name: 'assignment_id' })
    assignment: AssignmentEntity

    @ApiProperty({
        example: 'student-uuid-456',
        description: 'ID of the student who submitted this assignment',
    })
    @Column({ type: 'uuid', nullable: false })
    student_id: string

    @ApiPropertyOptional({
        description: 'Student who submitted this assignment',
        type: () => StudentEntity,
    })
    @ManyToOne(() => StudentEntity, student => student.submissions, { nullable: false })
    @JoinColumn({ name: 'student_id' })
    student: StudentEntity

    @ApiPropertyOptional({
        example: [
            {
                filename: 'project_report.pdf',
                url: 'https://storage.example.com/files/project_report.pdf',
                size: 2048576,
                type: 'application/pdf',
            },
            {
                filename: 'source_code.zip',
                url: 'https://storage.example.com/files/source_code.zip',
                size: 15728640,
                type: 'application/zip',
            },
        ],
        description: 'Submission files information stored as JSON',
    })
    @Column({ type: 'jsonb', nullable: true })
    submission_files?: any[]

    @ApiProperty({
        example: '2024-01-15T14:30:00Z',
        description: 'Date and time when the assignment was submitted',
    })
    @Column({ type: 'timestamptz', nullable: false })
    submitted_at: Date

    @ApiPropertyOptional({
        example: 'This is a comment on the assignment submission',
        description: 'Comment on the assignment submission',
    })
    @Column({ type: 'text', nullable: true })
    comment?: string
}

import { AbstractEntity } from "@src/common";
import { AssignmentEntity } from "@src/modules/assignments/entities/assignment.entity";
import { InstructorEntity } from "@src/modules/instructors/entities/instructor.entity";
import { StudentEntity } from "@src/modules/students/entities/student.entity";
import { Column, Entity, JoinColumn, ManyToOne, RelationId } from "typeorm";
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('grades')
export class GradesEntity extends AbstractEntity {
    @ApiProperty({
        example: 85,
        description: 'Grade percentage (0-100)'
    })
    @Column('int')
    gradePercentage: number;

    @ApiProperty({
        example: 'Excellent work! Well-structured code and comprehensive documentation.',
        description: 'Detailed feedback from the grader'
    })
    @Column()
    feedback: string;

    @ApiProperty({
        example: 'completed',
        description: 'Status of the grade',
        default: 'not-submitted'
    })
    @Column({ default: 'not-submitted' })
    status: string;

    @ApiPropertyOptional({
        description: 'Assignment that this grade belongs to',
        type: () => AssignmentEntity
    })
    @ManyToOne(() => AssignmentEntity, assignment => assignment.grades, { nullable: false })
    @JoinColumn({ name: 'assignmentId' })
    assignment: AssignmentEntity;

    @ApiProperty({
        example: 'assignment-uuid-456',
        description: 'ID of the assignment being graded'
    })
    @RelationId((grade: GradesEntity) => grade.assignment)
    assignmentId: string;

    @ApiPropertyOptional({
        description: 'Student who this grade belongs to',
        type: () => StudentEntity
    })
    @ManyToOne(() => StudentEntity, student => student.grades, { nullable: false })
    @JoinColumn({ name: 'studentId' })
    student: StudentEntity;

    @ApiProperty({
        example: 'student-uuid-789',
        description: 'ID of the student who received this grade'
    })
    @RelationId((grade: GradesEntity) => grade.student)
    studentId: string;

    @ApiPropertyOptional({
        description: 'Instructor who graded this assignment',
        type: () => InstructorEntity
    })
    @ManyToOne(() => InstructorEntity, instructor => instructor.grades, { nullable: false })
    @JoinColumn({ name: 'gradedById' })
    gradedBy: InstructorEntity;

    @ApiProperty({
        example: 'instructor-uuid-123',
        description: 'ID of the instructor who graded the assignment'
    })
    @RelationId((grade: GradesEntity) => grade.gradedBy)
    gradedById: string;

    @ApiProperty({
        example: '2024-01-15T10:30:00.000Z',
        description: 'Date and time when the grade was assigned',
        type: 'string',
        format: 'date-time'
    })
    @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
    gradeAt: Date;
}

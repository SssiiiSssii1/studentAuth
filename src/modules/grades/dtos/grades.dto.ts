import { ApiProperty } from '@nestjs/swagger'
import { NumberField, OptionalStringField, UUIDField } from '@common/smart-docs'
import { IsNotEmpty, IsNumber, IsString, IsUUID, Max, Min } from 'class-validator'

export class GradesDto {
    @NumberField({ example: 85, description: 'Grade percentage (0-100)', min: 0, max: 100 })
    gradePercentage: number

    @OptionalStringField({
        example: 'Excellent work! Well-structured code and comprehensive documentation.',
        description: 'Detailed feedback from the grader',
    })
    feedback?: string

    @UUIDField({ example: 'instructor-uuid-123', description: 'ID of the instructor who graded the assignment' })
    gradedById: string

    @UUIDField({ example: 'assignment-uuid-456', description: 'ID of the assignment being graded' })
    assignmentId: string

    @UUIDField({ example: 'student-uuid-789', description: 'ID of the student who is being graded' })
    studentId: string
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { NumberField, OptionalStringField, UUIDField } from '@common/smart-docs'
import { IsNotEmpty, IsNumber, Max, Min } from 'class-validator'

export class GradeResponseDto {
    @ApiProperty({
        example: 'grade-uuid-123',
        description: 'Unique identifier for the grade',
    })
    id: string

    @NumberField({ example: 85, description: 'Grade percentage (0-100)', min: 0, max: 100 })
    gradePercentage: number

    @OptionalStringField({
        example: 'Excellent work! Well-structured code and comprehensive documentation.',
        description: 'Detailed feedback from the grader',
    })
    feedback?: string

    @ApiProperty({
        example: 'graded',
        description: 'Status of the grade',
        enum: ['fail', 'graded', 'not-submitted'],
    })
    status: string

    @UUIDField({ example: 'assignment-uuid-456', description: 'ID of the assignment being graded' })
    assignmentId: string

    @UUIDField({ example: 'student-uuid-789', description: 'ID of the student who received this grade' })
    studentId: string

    @UUIDField({ example: 'instructor-uuid-123', description: 'ID of the instructor who graded the assignment' })
    gradedById: string

    @ApiProperty({
        example: '2024-01-15T10:30:00.000Z',
        description: 'Date and time when the grade was assigned',
        type: 'string',
        format: 'date-time',
    })
    gradeAt: Date

    @ApiProperty({
        example: '2024-01-15T10:00:00.000Z',
        description: 'Date and time when the grade was created',
        type: 'string',
        format: 'date-time',
    })
    created_at: Date

    @ApiProperty({
        example: '2024-01-15T10:30:00.000Z',
        description: 'Date and time when the grade was last updated',
        type: 'string',
        format: 'date-time',
    })
    updated_at: Date
}

export class StandardApiResponseDto {
    @ApiProperty({
        example: 'Operation completed successfully',
        description: 'Response message',
    })
    message: string

    @ApiProperty({
        description: 'Response data',
    })
    data: any
}

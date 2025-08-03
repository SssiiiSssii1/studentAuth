import { ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsNumber, Min, Max, IsNotEmpty } from 'class-validator';

@ApiTags('Grades')
export class GradeResponseDto {
    @ApiProperty({
        example: 'grade-uuid-123',
        description: 'Unique identifier for the grade'
    })
    id: string;

    @ApiProperty({
        example: 85,
        description: 'Grade percentage (0-100)',
        minimum: 0,
        maximum: 100,
        type: 'integer'
    })
    @IsNotEmpty()
    @IsNumber({ maxDecimalPlaces: 0 })
    @Min(0)
    @Max(100)
    gradePercentage: number;

    @ApiPropertyOptional({
        example: 'Excellent work! Well-structured code and comprehensive documentation.',
        description: 'Detailed feedback from the grader'
    })
    feedback?: string;

    @ApiProperty({
        example: 'graded',
        description: 'Status of the grade',
        enum: ['fail', 'graded', 'not-submitted']
    })
    status: string;

    @ApiProperty({
        example: 'assignment-uuid-456',
        description: 'ID of the assignment being graded'
    })
    assignmentId: string;

    @ApiProperty({
        example: 'student-uuid-789',
        description: 'ID of the student who received this grade'
    })
    studentId: string;

    @ApiProperty({
        example: 'instructor-uuid-123',
        description: 'ID of the instructor who graded the assignment'
    })
    gradedById: string;

    @ApiProperty({
        example: '2024-01-15T10:30:00.000Z',
        description: 'Date and time when the grade was assigned',
        type: 'string',
        format: 'date-time'
    })
    gradeAt: Date;

    @ApiProperty({
        example: '2024-01-15T10:00:00.000Z',
        description: 'Date and time when the grade was created',
        type: 'string',
        format: 'date-time'
    })
    created_at: Date;

    @ApiProperty({
        example: '2024-01-15T10:30:00.000Z',
        description: 'Date and time when the grade was last updated',
        type: 'string',
        format: 'date-time'
    })
    updated_at: Date;
}

export class StandardApiResponseDto {
    @ApiProperty({
        example: 'Operation completed successfully',
        description: 'Response message'
    })
    message: string;

    @ApiProperty({
        description: 'Response data'
    })
    data: any;
}
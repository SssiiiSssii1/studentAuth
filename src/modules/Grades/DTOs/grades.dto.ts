import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsString, IsUUID, Min, Max } from "class-validator";
import { ApiProperty } from '@nestjs/swagger';

export class GradesDTO {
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

    @ApiProperty({
        example: 'Excellent work! Well-structured code and comprehensive documentation.',
        description: 'Detailed feedback from the grader',
    })
    @IsString()
    feedback?: string;

    @ApiProperty({
        example: 'instructor-uuid-123',
        description: 'ID of the instructor who graded the assignment',
    })
    @IsNotEmpty()
    @IsUUID()
    gradedById: string;

    @ApiProperty({
        example: 'assignment-uuid-456',
        description: 'ID of the assignment being graded',
    })
    @IsNotEmpty()
    @IsUUID()
    assignmentId: string;

    @ApiProperty({
        example: 'student-uuid-789',
        description: 'ID of the student who is being graded',
    })
    @IsNotEmpty()
    @IsUUID()
    studentId: string;

    @ApiProperty({
        example: 'graded',
        description: 'Status of the grade',
        enum: ['fail', 'graded', 'not-submitted'],
        default: 'not-submitted'
    })
    @IsNotEmpty()
    @IsString()
    @IsEnum(['fail', 'graded', 'not-submitted'])
    status: string;

    @ApiProperty({
        example: '2024-01-15T10:30:00.000Z',
        description: 'Date and time when the grade was assigned',
        type: 'string',
        format: 'date-time',
    })
    @IsNotEmpty()
    @IsDateString()
    gradeAt: string;
}

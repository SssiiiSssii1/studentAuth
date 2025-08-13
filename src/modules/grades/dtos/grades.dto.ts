import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsNumber, IsString, IsUUID, Max, Min } from 'class-validator'

export class GradesDto {
    @ApiProperty({
        example: 85,
        description: 'Grade percentage (0-100)',
        minimum: 0,
        maximum: 100,
        type: 'integer',
    })
    @IsNotEmpty()
    @IsNumber({ maxDecimalPlaces: 0 })
    @Min(0)
    @Max(100)
    gradePercentage: number

    @ApiProperty({
        example: 'Excellent work! Well-structured code and comprehensive documentation.',
        description: 'Detailed feedback from the grader',
    })
    @IsString()
    feedback?: string

    @ApiProperty({
        example: 'instructor-uuid-123',
        description: 'ID of the instructor who graded the assignment',
    })
    @IsNotEmpty()
    @IsUUID()
    gradedById: string

    @ApiProperty({
        example: 'assignment-uuid-456',
        description: 'ID of the assignment being graded',
    })
    @IsNotEmpty()
    @IsUUID()
    assignmentId: string

    @ApiProperty({
        example: 'student-uuid-789',
        description: 'ID of the student who is being graded',
    })
    @IsNotEmpty()
    @IsUUID()
    studentId: string
}

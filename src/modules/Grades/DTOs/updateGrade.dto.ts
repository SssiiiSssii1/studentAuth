import { IsNotEmpty, IsNumber, IsString, IsUUID, Min, Max } from "class-validator";
import { ApiProperty } from '@nestjs/swagger';

export class UpdateGradeDTO {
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
        example: 'Revised feedback: Outstanding implementation with improved error handling.',
        description: 'Updated detailed feedback from the grader',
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


}
import { IsString, IsNotEmpty, IsDate, IsUUID, IsOptional } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class assignmentDTO {
    @ApiProperty({
        example: 'Final Project Assignment',
        description: 'Title of the assignment',
        maxLength: 255,
    })
    @IsNotEmpty()
    @IsString()
    @Transform(({ value }: { value: string }) => value.trim().toLowerCase())
    title: string;

    @ApiProperty({
        example: 'Must include user authentication, database integration, and responsive design',
        description: 'Specific requirements and criteria for the assignment',
    })
    @IsNotEmpty()
    @IsString()
    requirements: string;

    @ApiProperty({
        example: 'scheduled-program-uuid-123',
        description: 'ID of the scheduled program this assignment belongs to',
    })
    @IsNotEmpty()
    @IsString()
    @IsUUID()
    scheduledProgramId: string;

    @ApiProperty({
        example: '2024-01-15T23:59:59.000Z',
        description: 'Assignment due date and time',
        type: 'string',
        format: 'date-time',
    })
    @IsNotEmpty()
    @Type(() => Date)
    @IsDate()
    endDate: Date;

    @ApiProperty({
        example: '2024-01-01T00:00:00.000Z',
        description: 'Assignment start date and time',
        type: 'string',
        format: 'date-time',
    })
    @IsNotEmpty()
    @Type(() => Date)
    @IsDate()
    startDate: Date;

    @ApiProperty({
        example: 'instructor-uuid-123',
        description: 'ID of the instructor who created the assignment',
    })
    @IsUUID()
    @IsNotEmpty()
    @IsString()
    createdById: string;
}
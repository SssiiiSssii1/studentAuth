import { ApiProperty } from '@nestjs/swagger'
import { StringField, UUIDField } from '@common/smart-docs'
import { Transform, Type } from 'class-transformer'
import { IsDate, IsNotEmpty, IsString, IsUUID } from 'class-validator'

export class CreateAssignmentDto {
    @StringField({ example: 'Final Project Assignment', description: 'Title of the assignment', maxLength: 255 })
    @Transform(({ value }: { value: string }) => value.trim().toLowerCase())
    title: string

    @StringField({
        example: 'Must include user authentication, database integration, and responsive design',
        description: 'Specific requirements and criteria for the assignment',
    })
    requirements: string

    @UUIDField({
        example: 'scheduled-program-uuid-123',
        description: 'ID of the scheduled program this assignment belongs to',
    })
    scheduledProgramId: string

    @ApiProperty({
        example: '2024-01-15T23:59:59.000Z',
        description: 'Assignment due date and time',
        type: 'string',
        format: 'date-time',
    })
    @IsNotEmpty()
    @Type(() => Date)
    @IsDate()
    endDate: Date

    @ApiProperty({
        example: '2024-01-01T00:00:00.000Z',
        description: 'Assignment start date and time',
        type: 'string',
        format: 'date-time',
    })
    @IsNotEmpty()
    @Type(() => Date)
    @IsDate()
    startDate: Date

    @UUIDField({
        example: 'instructor-uuid-123',
        description: 'ID of the instructor who created the assignment',
    })
    createdById: string
}

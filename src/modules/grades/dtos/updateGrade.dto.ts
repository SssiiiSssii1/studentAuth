import { ApiProperty } from '@nestjs/swagger'
import { NumberField, OptionalStringField, UUIDField } from '@common/smart-docs'
import { IsNotEmpty, IsNumber, IsString, IsUUID, Max, Min } from 'class-validator'

export class UpdateGradeDto {
    @NumberField({ example: 85, description: 'Grade percentage (0-100)', min: 0, max: 100 })
    gradePercentage: number

    @OptionalStringField({
        example: 'Revised feedback: Outstanding implementation with improved error handling.',
        description: 'Updated detailed feedback from the grader',
    })
    feedback?: string

    @UUIDField({ example: 'instructor-uuid-123', description: 'ID of the instructor who graded the assignment' })
    gradedById: string
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsOptional, IsDate, IsArray, IsNotEmpty, IsUUID, IsString, ValidateNested, IsUrl, IsNumber, IsPositive, MaxLength } from 'class-validator'

export class SubmissionFileDto {
    @ApiProperty({
        example: 'project_report.pdf',
        description: 'Name of the uploaded file'
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    filename: string

    @ApiProperty({
        example: 'https://storage.example.com/files/project_report.pdf',
        description: 'URL to the uploaded file'
    })
    @IsUrl()
    @IsNotEmpty()
    url: string

    @ApiProperty({
        example: 2048576,
        description: 'File size in bytes'
    })
    @IsNumber()
    @IsPositive()
    size: number

    @ApiProperty({
        example: 'application/pdf',
        description: 'MIME type of the file'
    })
    @IsString()
    @IsNotEmpty()
    type: string
}

export class CreateAssignmentSubmissionDto {
    @ApiProperty({
        example: 'assignment-uuid-123',
        description: 'ID of the assignment this submission belongs to',
    })
    @IsUUID()
    @IsNotEmpty()
    assignment_id: string

    @ApiProperty({
        example: 'student-uuid-456',
        description: 'ID of the student who submitted this assignment',
    })
    @IsUUID()
    @IsNotEmpty()
    student_id: string


    @ApiPropertyOptional({
        description: 'Submission files information',
        type: [SubmissionFileDto]
    })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SubmissionFileDto)
    submission_files?: SubmissionFileDto[]

    @ApiProperty({
        example: '2024-01-15T14:30:00Z',
        description: 'Date and time when the assignment was submitted',
    })
    @IsDate()
    @Type(() => Date)
    submitted_at: Date

    @ApiPropertyOptional({
        example: 'This is a comment on the assignment submission',
        description: 'Comment on the assignment submission',
    })
    @IsString()
    @IsOptional()
    comment?: string
}



export class SubmissionResponseDto {
    @ApiProperty({ example: 'submission-uuid-123' })
    id: string

    @ApiProperty({ example: 'assignment-uuid-123' })
    assignment_id: string

    @ApiProperty({ example: 'student-uuid-456' })
    student_id: string

    @ApiPropertyOptional({ type: [SubmissionFileDto] })
    submission_files?: SubmissionFileDto[]

    @ApiProperty({ example: '2024-01-15T14:30:00Z' })
    submitted_at: Date

    @ApiPropertyOptional({ example: 'This is a comment' })
    comment?: string

    @ApiProperty({ example: '2024-01-15T14:30:00Z' })
    created_at: Date

    @ApiProperty({ example: '2024-01-15T14:30:00Z' })
    updated_at: Date
}

export class SubmissionViewDto {
    @ApiProperty({ example: 'submission-uuid-123' })
    submissionId: string

    @ApiProperty({ example: 'John Doe' })
    studentName: string

    @ApiProperty({ example: '2024-01-15T14:30:00Z' })
    submittedAt: Date

    @ApiProperty({
        example: [{ name: 'report.pdf', url: 'http://example.com/files/report.pdf', type: 'pdf' }]
    })
    fileUrl: any[]

    @ApiPropertyOptional({ example: 'This is my assignment submission' })
    comment?: string

    @ApiPropertyOptional({ example: '85/100' })
    grade?: string

    @ApiProperty({
        example: 'Pass',
        enum: ['Pass', 'Fail', 'Submitted (Not Graded)'],
        description: 'Status of the submission'
    })
    status: string
}


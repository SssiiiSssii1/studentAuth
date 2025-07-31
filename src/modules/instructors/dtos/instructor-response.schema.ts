import { ApiProperty } from '@nestjs/swagger'

/**
 * Schema class for Swagger documentation of InstructorResponse
 */
export class InstructorResponseSchema {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Instructor unique identifier',
  })
  id: string

  @ApiProperty({
    example: 'John Smith',
    description: 'Full name of the instructor',
  })
  name: string

  @ApiProperty({
    example: 'john.smith@example.com',
    description: 'Email address of the instructor',
  })
  email: string

  @ApiProperty({
    example: 'Expert in 3D animation with 10+ years of experience in the industry.',
    description: 'Biography and background of the instructor',
    required: false,
  })
  bio?: string

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the instructor was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-16T14:20:00Z',
    description: 'When the instructor was last updated',
  })
  updated_at: Date
}
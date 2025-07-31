import { OptionalStringField, OptionalEmailField } from '@common/smart-docs'

export class UpdateInstructorDto {
  @OptionalStringField({
    example: 'John Smith',
    description: 'Full name of the instructor',
    minLength: 2,
    maxLength: 255,
  })
  name?: string

  @OptionalEmailField({
    example: 'john.smith@example.com',
    description: 'Email address of the instructor',
    maxLength: 255,
  })
  email?: string

  @OptionalStringField({
    example: 'Expert in 3D animation with 10+ years of experience in the industry.',
    description: 'Biography and background of the instructor',
    maxLength: 2000,
  })
  bio?: string
} 
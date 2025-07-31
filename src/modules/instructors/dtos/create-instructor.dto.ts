import { NameField, EmailField, OptionalStringField } from '@common/smart-docs'

export class CreateInstructorDto {
  @NameField({
    example: 'John Smith',
    description: 'Full name of the instructor',
    maxLength: 255,
  })
  name: string

  @EmailField({
    example: 'john.smith@example.com',
    description: 'Email address of the instructor',
    maxLength: 255,
  })
  email: string

  @OptionalStringField({
    example: 'Expert in 3D animation with 10+ years of experience in the industry.',
    description: 'Biography and background of the instructor',
    maxLength: 2000,
  })
  bio?: string
} 
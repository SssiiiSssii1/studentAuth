import { ProgramLevel } from '@common/enums'
import { OptionalStringField, OptionalEnumField, OptionalNumberField, OptionalUUIDArrayField } from '@common/smart-docs'

export class UpdateProgramDto {
  @OptionalStringField({
    example: 'Advanced Blender Techniques',
    description: 'Program title',
    minLength: 3,
    maxLength: 255,
  })
  title?: string

  @OptionalStringField({
    example: 'Master advanced 3D modeling and animation techniques',
    description: 'Program description',
    maxLength: 1000,
  })
  description?: string

  @OptionalStringField({
    example:
      'This comprehensive course covers everything from basic modeling to advanced animation techniques, perfect for aspiring 3D artists.',
    description:
      'What this course is about - detailed explanation of course content and objectives',
    maxLength: 2000,
  })
  what_course_about?: string

  @OptionalEnumField(ProgramLevel, {
    example: ProgramLevel.ADVANCED,
    description: 'Program difficulty level',
  })
  level?: ProgramLevel

  @OptionalStringField({
    example: 'https://example.com/new-thumbnail.jpg',
    description: 'Program thumbnail image URL',
    maxLength: 500,
  })
  thumbnail?: string

  @OptionalStringField({
    example: 'Blender',
    description: 'Software used in the program',
    maxLength: 255,
  })
  software?: string

  @OptionalNumberField({
    example: 299.99,
    description: 'Price of the program in USD',
    min: 0,
  })
  price?: number

  @OptionalUUIDArrayField({
    example: ['456e7890-e89b-12d3-a456-426614174001'],
    description: 'Array of tag IDs to associate with the program',
  })
  tag_ids?: string[]
}
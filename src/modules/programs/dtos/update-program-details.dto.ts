import { ProgramLevel } from '@common/enums'
import { StringField, NumberField, OptionalStringField, OptionalEnumField, OptionalUUIDArrayField } from '@common/smart-docs'

export class UpdateProgramDetailsDto {
  @OptionalStringField({
    example:
      'This comprehensive course covers everything from basic modeling to advanced animation techniques, perfect for aspiring 3D artists.',
    description:
      'What this course is about - detailed explanation of course content and objectives',
    maxLength: 2000,
  })
  what_course_about?: string

  @StringField({
    example: 'Blender',
    description: 'Software used in the program',
    minLength: 2,
    maxLength: 255,
  })
  software: string

  @NumberField({
    example: 299.99,
    description: 'Price of the program in USD',
    min: 0,
  })
  price: number

  @OptionalEnumField(ProgramLevel, {
    example: ProgramLevel.BEGINNER,
    description: 'Program difficulty level',
  })
  level?: ProgramLevel

  @OptionalUUIDArrayField({
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'Array of tag IDs to associate with the program',
  })
  tag_ids?: string[]
}

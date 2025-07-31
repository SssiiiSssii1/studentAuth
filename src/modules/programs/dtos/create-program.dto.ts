import { StringField, OptionalStringField } from '@common/smart-docs'

export class CreateProgramDto {
  @StringField({
    example: 'Blender 3D Modeling Fundamentals',
    description: 'Program title',
    minLength: 3,
    maxLength: 255,
  })
  title: string

  @OptionalStringField({
    example: 'Learn the fundamentals of 3D modeling using Blender software',
    description: 'Detailed program description',
    maxLength: 1000,
  })
  description?: string
}

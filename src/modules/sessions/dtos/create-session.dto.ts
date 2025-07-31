import { StringField, OptionalStringField, UUIDField } from '@common/smart-docs'

export class CreateSessionDto {
  @StringField({
    example: 'Introduction to Blender Interface',
    description: 'Session title',
    minLength: 3,
    maxLength: 255,
  })
  title: string

  @OptionalStringField({
    example: 'Learn the basics of Blender interface and navigation tools',
    description: 'Detailed session description',
    maxLength: 1000,
  })
  description?: string

  @UUIDField({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the program this session belongs to',
  })
  program_id: string
}

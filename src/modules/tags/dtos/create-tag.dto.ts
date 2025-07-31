import { StringField } from '@common/smart-docs'

export class CreateTagDto {
  @StringField({
    example: 'Animation',
    description: 'Tag name',
    minLength: 2,
    maxLength: 255,
  })
  name: string
} 
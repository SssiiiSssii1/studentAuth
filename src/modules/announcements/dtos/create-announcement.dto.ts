import { AnnouncementVisibility } from '@common/enums'
import { EnumField, OptionalBooleanField, StringField, UUIDField } from '@common/smart-docs'

export class CreateAnnouncementDto {
  @StringField({
    example: 'Important Update: Course Schedule Change',
    description: 'Title of the announcement',
    minLength: 3,
    maxLength: 255,
  })
  title: string

  @StringField({
    example:
      "Important update: Tomorrow's session will start 30 minutes late due to technical maintenance.",
    description: 'The announcement message content',
    minLength: 10,
    maxLength: 2000,
  })
  message: string

  @EnumField(AnnouncementVisibility, {
    example: AnnouncementVisibility.PUBLIC,
    description: 'Visibility level of the announcement',
  })
  visibility: AnnouncementVisibility

  @UUIDField({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the scheduled program this announcement belongs to',
  })
  scheduled_program_id: string

  @OptionalBooleanField({
    example: true,
    description: 'Whether the announcement is currently active/visible',
  })
  is_active?: boolean
}

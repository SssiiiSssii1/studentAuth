import { AnnouncementVisibility } from '@common/enums'
import { OptionalStringField, OptionalEnumField, OptionalBooleanField } from '@common/smart-docs'

export class UpdateAnnouncementDto {
  @OptionalStringField({
    example: 'Important Update: Course Schedule Change',
    description: 'Title of the announcement',
    minLength: 3,
    maxLength: 255,
  })
  title?: string

  @OptionalStringField({
    example: "Important update: Tomorrow's session will start 30 minutes late due to technical maintenance.",
    description: 'The announcement message content',
    minLength: 10,
    maxLength: 2000,
  })
  message?: string

  @OptionalEnumField(AnnouncementVisibility, {
    example: AnnouncementVisibility.PRIVATE,
    description: 'Visibility level of the announcement',
  })
  visibility?: AnnouncementVisibility

  @OptionalBooleanField({
    example: false,
    description: 'Whether the announcement is currently active/visible',
  })
  is_active?: boolean
} 
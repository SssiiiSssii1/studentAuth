import { ApiProperty } from '@nestjs/swagger'
import { AnnouncementResponseSchema } from './announcement-response.schema'

export class AnnouncementPaginatedResponseDto {
  @ApiProperty({
    description: 'Total number of announcements',
    example: 8,
  })
  totalCount: number

  @ApiProperty({
    description: 'Total number of pages',
    example: 1,
  })
  pages: number

  @ApiProperty({
    description: 'Array of announcements',
    type: [AnnouncementResponseSchema],
  })
  items: AnnouncementResponseSchema[]
}
import { ApiProperty } from '@nestjs/swagger'
import { TagResponseSchema } from './tag-response.schema'

export class TagPaginatedResponseDto {
  @ApiProperty({
    description: 'Total number of tags',
    example: 25,
  })
  totalCount: number

  @ApiProperty({
    description: 'Total number of pages',
    example: 3,
  })
  pages: number

  @ApiProperty({
    description: 'Array of tags',
    type: [TagResponseSchema],
  })
  items: TagResponseSchema[]
}
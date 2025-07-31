import { ApiProperty } from '@nestjs/swagger'
import { SessionResponseSchema } from './session-response.schema'

export class SessionPaginatedResponseDto {
  @ApiProperty({
    description: 'Total number of sessions',
    example: 18,
  })
  totalCount: number

  @ApiProperty({
    description: 'Total number of pages',
    example: 2,
  })
  pages: number

  @ApiProperty({
    description: 'Array of sessions',
    type: [SessionResponseSchema],
  })
  items: SessionResponseSchema[]
}
import { ApiProperty } from '@nestjs/swagger'
import { SessionMaterialResponseSchema } from './session-material-response.schema'

export class SessionMaterialPaginatedResponseDto {
  @ApiProperty({
    description: 'Total number of session materials',
    example: 6,
  })
  totalCount: number

  @ApiProperty({
    description: 'Total number of pages',
    example: 1,
  })
  pages: number

  @ApiProperty({
    description: 'Array of session materials',
    type: [SessionMaterialResponseSchema],
  })
  items: SessionMaterialResponseSchema[]
}
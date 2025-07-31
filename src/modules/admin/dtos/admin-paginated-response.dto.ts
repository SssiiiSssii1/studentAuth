import { ApiProperty } from '@nestjs/swagger'
import { AdminResponseSchema } from './admin-response.schema'

export class AdminPaginatedResponseDto {
  @ApiProperty({
    description: 'Total number of admins',
    example: 15,
  })
  totalCount: number

  @ApiProperty({
    description: 'Total number of pages',
    example: 2,
  })
  pages: number

  @ApiProperty({
    description: 'Array of admin records',
    type: [AdminResponseSchema],
  })
  items: AdminResponseSchema[]
}
import { ApiProperty } from '@nestjs/swagger'

export class PaginatedResponseDto<T> {
  @ApiProperty({
    description: 'Total number of items',
    example: 25,
  })
  totalCount: number

  @ApiProperty({
    description: 'Total number of pages',
    example: 3,
  })
  pages: number

  @ApiProperty({
    description: 'Array of items',
    isArray: true,
  })
  items: T[]
} 
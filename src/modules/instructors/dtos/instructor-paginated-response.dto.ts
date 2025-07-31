import { ApiProperty } from '@nestjs/swagger'
import { InstructorResponseSchema } from './instructor-response.schema'

export class InstructorPaginatedResponseDto {
  @ApiProperty({
    description: 'Total number of instructors',
    example: 12,
  })
  totalCount: number

  @ApiProperty({
    description: 'Total number of pages',
    example: 2,
  })
  pages: number

  @ApiProperty({
    description: 'Array of instructors',
    type: [InstructorResponseSchema],
  })
  items: InstructorResponseSchema[]
}
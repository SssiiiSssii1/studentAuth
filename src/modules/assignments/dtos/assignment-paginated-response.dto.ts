import { ApiProperty } from '@nestjs/swagger'
import { AssignmentResponseSchema } from './assignment-response.schema'

export class AssignmentPaginatedResponseDto {
  @ApiProperty({ description: 'Total number of assignments', example: 10 })
  totalCount: number

  @ApiProperty({ description: 'Total number of pages', example: 2 })
  pages: number

  @ApiProperty({ description: 'Array of assignments', type: [AssignmentResponseSchema] })
  items: AssignmentResponseSchema[]
}



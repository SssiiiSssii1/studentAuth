import { ApiProperty } from '@nestjs/swagger'
import { ProgramSummaryDto } from './program-summary.dto'

export class ProgramPaginatedResponseDto {
  @ApiProperty({
    description: 'Total number of programs',
    example: 25,
  })
  totalCount: number

  @ApiProperty({
    description: 'Total number of pages',
    example: 3,
  })
  pages: number

  @ApiProperty({
    description: 'Array of program summaries',
    type: [ProgramSummaryDto],
  })
  items: ProgramSummaryDto[]
} 
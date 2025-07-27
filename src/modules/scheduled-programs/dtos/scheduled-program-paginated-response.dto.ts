import { ApiProperty } from '@nestjs/swagger'
import { ScheduledProgramSummaryDto } from './scheduled-program-summary.dto'

export class ScheduledProgramPaginatedResponseDto {
  @ApiProperty({
    description: 'Total number of scheduled programs',
    example: 10,
  })
  totalCount: number

  @ApiProperty({
    description: 'Total number of pages',
    example: 2,
  })
  pages: number

  @ApiProperty({
    description: 'Array of scheduled program summaries',
    type: [ScheduledProgramSummaryDto],
  })
  items: ScheduledProgramSummaryDto[]
} 
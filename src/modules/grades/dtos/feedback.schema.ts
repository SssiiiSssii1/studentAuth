import { ApiProperty } from '@nestjs/swagger'

export class FeedbackSchema {
  @ApiProperty({ example: 'Excellent work! Well-structured code and comprehensive documentation.', nullable: true })
  feedback: string | null
}



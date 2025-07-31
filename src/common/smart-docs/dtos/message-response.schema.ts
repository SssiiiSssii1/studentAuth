import { ApiProperty } from '@nestjs/swagger'

/**
 * Common schema for simple message responses
 */
export class MessageResponseSchema {
  @ApiProperty({
    example: 'Operation completed successfully',
    description: 'Success message',
  })
  message: string
}
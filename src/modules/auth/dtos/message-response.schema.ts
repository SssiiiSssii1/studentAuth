import { ApiProperty } from '@nestjs/swagger'

/**
 * Schema class for simple message responses
 */
export class MessageResponseSchema {
  @ApiProperty({
    example: 'Operation completed successfully',
    description: 'Success message',
  })
  message: string
}
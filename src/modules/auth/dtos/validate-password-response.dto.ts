import { ApiProperty } from '@nestjs/swagger'

export class ValidatePasswordResponseDto {
  @ApiProperty({
    example: 'Password is correct',
    description: 'Validation result message',
  })
  message: string
}
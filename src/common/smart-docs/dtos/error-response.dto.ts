import { ApiProperty } from '@nestjs/swagger'

export class ValidationErrorDetailDto {
  @ApiProperty({
    example: 'email',
    description: 'The field that failed validation'
  })
  field!: string

  @ApiProperty({
    example: 'Email must be valid',
    description: 'The validation error message'
  })
  message!: string
}

export class StandardErrorResponseDto {
  @ApiProperty({
    example: 400,
    description: 'HTTP status code'
  })
  statusCode!: number

  @ApiProperty({
    example: 'Validation failed',
    description: 'Error message or array of messages'
  })
  message!: string | string[]

  @ApiProperty({
    example: 'Bad Request',
    description: 'HTTP error name'
  })
  error!: string
}

export class ValidationErrorResponseDto extends StandardErrorResponseDto {
  @ApiProperty({
    type: [ValidationErrorDetailDto],
    description: 'Detailed validation errors',
    required: false
  })
  errors?: ValidationErrorDetailDto[]
}

export class UnauthorizedErrorResponseDto {
  @ApiProperty({ example: 401 })
  statusCode!: number

  @ApiProperty({ example: 'Unauthorized' })
  message!: string

  @ApiProperty({ example: 'Unauthorized' })
  error!: string
}

export class ForbiddenErrorResponseDto {
  @ApiProperty({ example: 403 })
  statusCode!: number

  @ApiProperty({ example: 'Forbidden resource' })
  message!: string

  @ApiProperty({ example: 'Forbidden' })
  error!: string
}

export class NotFoundErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode!: number

  @ApiProperty({ example: 'Resource not found' })
  message!: string

  @ApiProperty({ example: 'Not Found' })
  error!: string
}

export class ConflictErrorResponseDto {
  @ApiProperty({ example: 409 })
  statusCode!: number

  @ApiProperty({ example: 'Resource already exists' })
  message!: string

  @ApiProperty({ example: 'Conflict' })
  error!: string
}
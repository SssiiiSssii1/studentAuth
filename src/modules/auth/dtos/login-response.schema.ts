import { ApiProperty } from '@nestjs/swagger'
import { Role } from '@common/enums'

/**
 * Schema class for Swagger documentation of LoginResponse
 */
export class LoginResponseSchema {
  @ApiProperty({
    description: 'User information and access token',
    type: 'object',
    properties: {
      id: {
        type: 'string',
        example: '123e4567-e89b-12d3-a456-426614174000',
        description: 'User unique identifier'
      },
      email: {
        type: 'string',
        example: 'admin@example.com',
        description: 'User email address'
      },
      fullName: {
        type: 'string',
        example: 'John Doe',
        description: 'User full name'
      },
      role: {
        type: 'string',
        enum: Object.values(Role),
        example: Role.ADMIN,
        description: 'User role'
      },
      accessToken: {
        type: 'string',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        description: 'JWT access token'
      }
    }
  })
  user: {
    id: string
    email: string
    fullName: string
    role: string
    accessToken: string
  }
}
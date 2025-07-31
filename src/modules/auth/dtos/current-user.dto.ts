import { ApiProperty } from '@nestjs/swagger'

export class CurrentUserDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'User unique identifier',
  })
  id: string

  @ApiProperty({
    example: 'admin@example.com',
    description: 'User email address',
  })
  email: string

  @ApiProperty({
    example: 'John Doe',
    description: 'User full name',
  })
  fullName: string

  @ApiProperty({
    example: 'ADMIN',
    description: 'User role',
    enum: ['ADMIN', 'INSTRUCTOR', 'STUDENT'],
  })
  role: string
}
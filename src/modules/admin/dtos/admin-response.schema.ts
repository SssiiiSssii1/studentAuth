import { ApiProperty } from '@nestjs/swagger'
import { Role } from '@common/enums'

/**
 * Schema class for Swagger documentation of AdminResponse
 */
export class AdminResponseSchema {
  @ApiProperty({
    example: '01982ccf-ed17-73ef-8bbf-52ca0203861b',
    description: 'Admin unique identifier',
  })
  id: string

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the admin was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-16T14:20:00Z',
    description: 'When the admin was last updated',
  })
  updated_at: Date

  @ApiProperty({
    example: null,
    description: 'When the admin was deleted (undefined if active)',
    nullable: true,
  })
  deleted_at?: Date

  @ApiProperty({
    example: 'admin@example.com',
    description: 'Admin email address',
  })
  email: string

  @ApiProperty({
    example: 'John Doe',
    description: 'Admin full name',
  })
  fullName: string

  @ApiProperty({
    example: Role.ADMIN,
    description: 'Admin role',
    enum: Role,
  })
  role: Role
}
import { ApiProperty } from '@nestjs/swagger'

/**
 * Schema class for Swagger documentation of TagResponse
 */
export class TagResponseSchema {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Tag unique identifier',
  })
  id: string

  @ApiProperty({
    example: 'Animation',
    description: 'Tag name',
  })
  name: string

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the tag was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2024-01-16T14:20:00Z',
    description: 'When the tag was last updated',
  })
  updated_at: Date
}
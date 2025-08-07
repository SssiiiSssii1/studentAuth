import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Role } from '@src/common/enums/role.enum'

export class InstructorResponseSchema {
  @ApiProperty({
    example: '01985082-c893-74fe-99a3-7c05669840c3',
    description: 'Unique identifier for the instructor',
  })
  id: string

  @ApiProperty({
    example: '2025-07-28T10:10:05.314Z',
    description: 'When the instructor was created',
  })
  created_at: Date

  @ApiProperty({
    example: '2025-07-28T10:10:05.314Z',
    description: 'When the instructor was last updated',
  })
  updated_at: Date

  @ApiProperty({
    example: null,
    description: 'When the instructor was deleted (null if not deleted)',
    nullable: true,
  })
  deleted_at?: Date

  @ApiProperty({
    example: 'John Smith',
    description: 'Full name of the instructor',
  })
  name: string

  @ApiProperty({
    example: 'john.smith@example.com',
    description: 'Email address of the instructor',
  })
  email: string

  @ApiPropertyOptional({
    example: 'Expert in 3D animation with 10+ years of experience in the industry.',
    description: 'Biography and background of the instructor',
  })
  bio?: string | null

  @ApiPropertyOptional({
    example: 'https://www.instagram.com/john_doe',
    description: 'Instagram profile URL',
  })
  instagram_url?: string | null

  @ApiPropertyOptional({
    example: 'https://www.facebook.com/john_doe',
    description: 'Facebook profile URL',
  })
  facebook_url?: string | null

  @ApiPropertyOptional({
    example: 'https://www.twitter.com/john_doe',
    description: 'Twitter profile URL',
  })
  twitter_url?: string | null

  @ApiPropertyOptional({
    example: 'https://www.dribbble.com/john_doe',
    description: 'Dribbble profile URL',
  })
  dribbble_url?: string | null

  @ApiPropertyOptional({
    example: 'https://www.behance.net/john_doe',
    description: 'Behance profile URL',
  })
  behance_url?: string | null

  @ApiPropertyOptional({
    example: 'https://www.artstation.com/john_doe',
    description: 'ArtStation profile URL',
  })
  artstation_url?: string | null

  @ApiProperty({
    example: true,
    description: 'Whether the instructor account is active',
  })
  isActive: boolean

  @ApiProperty({
    enum: Role,
    example: Role.INSTRUCTOR,
    description: 'Role of the user (admin or instructor)',
  })
  role: Role
}

export class InstructorPaginatedResponseDto {
  @ApiProperty({
    example: 25,
    description: 'Total number of instructors',
  })
  totalCount: number

  @ApiProperty({
    example: 3,
    description: 'Total number of pages',
  })
  pages: number

  @ApiProperty({
    type: [InstructorResponseSchema],
    description: 'Array of instructors',
  })
  items: InstructorResponseSchema[]
}
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator'

export class CreateSessionDto {
  @ApiProperty({
    example: 1,
    description: 'Sequential number of the session within the program',
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  session_number: number

  @ApiProperty({
    example: 'Introduction to Blender Interface',
    description: 'Session title',
    maxLength: 255,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string

  @ApiPropertyOptional({
    example: 'Learn the basics of Blender interface and navigation tools',
    description: 'Detailed session description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string

  @ApiPropertyOptional({
    example: 'https://example.com/session-thumbnail.jpg',
    description: 'Session thumbnail image URL',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  thumbnail?: string

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the program this session belongs to',
  })
  @IsUUID()
  program_id: string
}

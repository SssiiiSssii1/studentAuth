import { ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator'

export class UpdateSessionDto {
  @ApiPropertyOptional({
    example: 2,
    description: 'Sequential number of the session within the program',
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  session_number?: number

  @ApiPropertyOptional({
    example: 'Advanced Blender Modeling',
    description: 'Session title',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title?: string

  @ApiPropertyOptional({
    example: 'Master advanced modeling techniques in Blender',
    description: 'Session description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string

  @ApiPropertyOptional({
    example: 'https://example.com/new-thumbnail.jpg',
    description: 'Session thumbnail image URL',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  thumbnail?: string
}

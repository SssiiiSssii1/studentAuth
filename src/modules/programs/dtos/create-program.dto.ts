import { ProgramLevel } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator'

export class CreateProgramDto {
  @ApiProperty({
    example: 'Blender 3D Modeling Fundamentals',
    description: 'Program title',
    maxLength: 255,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string

  @ApiPropertyOptional({
    example: 'Learn the fundamentals of 3D modeling using Blender software',
    description: 'Detailed program description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string

  @ApiProperty({
    enum: ProgramLevel,
    example: ProgramLevel.BEGINNER,
    description: 'Program difficulty level',
  })
  @IsEnum(ProgramLevel)
  level: ProgramLevel

  @ApiPropertyOptional({
    example: 'https://example.com/program-thumbnail.jpg',
    description: 'Program thumbnail image URL',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  thumbnail?: string

  @ApiPropertyOptional({
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'Array of tag IDs to associate with the program',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  tag_ids?: string[]
}

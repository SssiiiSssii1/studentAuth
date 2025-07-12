import { ProgramLevel } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator'

export class UpdateProgramDto {
  @ApiPropertyOptional({
    example: 'Advanced Blender Techniques',
    description: 'Program title',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title?: string

  @ApiPropertyOptional({
    example: 'Master advanced 3D modeling and animation techniques',
    description: 'Program description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string

  @ApiPropertyOptional({
    enum: ProgramLevel,
    example: ProgramLevel.ADVANCED,
    description: 'Program difficulty level',
  })
  @IsOptional()
  @IsEnum(ProgramLevel)
  level?: ProgramLevel

  @ApiPropertyOptional({
    example: 'https://example.com/new-thumbnail.jpg',
    description: 'Program thumbnail image URL',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  thumbnail?: string

  @ApiPropertyOptional({
    type: [String],
    example: ['456e7890-e89b-12d3-a456-426614174001'],
    description: 'Array of tag IDs to associate with the program',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  tag_ids?: string[]
}

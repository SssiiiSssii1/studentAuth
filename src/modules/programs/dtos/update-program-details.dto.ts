import { ProgramLevel } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator'

export class UpdateProgramDetailsDto {
  @ApiPropertyOptional({
    example:
      'This comprehensive course covers everything from basic modeling to advanced animation techniques, perfect for aspiring 3D artists.',
    description:
      'What this course is about - detailed explanation of course content and objectives',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  what_course_about?: string

  @ApiProperty({
    example: 'Blender',
    description: 'Software used in the program',
    maxLength: 255,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  software: string

  @ApiProperty({
    example: 299.99,
    description: 'Price of the program in USD',
    type: 'number',
  })
  @IsNumber()
  @Min(0)
  price: number

  @ApiPropertyOptional({
    enum: ProgramLevel,
    example: ProgramLevel.BEGINNER,
    description: 'Program difficulty level',
  })
  @IsOptional()
  @IsEnum(ProgramLevel)
  level?: ProgramLevel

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

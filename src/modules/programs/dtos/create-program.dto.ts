import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsOptional,
  IsString,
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
}

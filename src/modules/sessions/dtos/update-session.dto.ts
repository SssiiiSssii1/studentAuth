import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator'

export class UpdateSessionDto {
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
}

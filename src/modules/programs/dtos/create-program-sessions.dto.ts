import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'

export class CreateSessionItemDto {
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
}

export class CreateProgramSessionsDto {
  @ApiProperty({
    type: [CreateSessionItemDto],
    description: 'Array of sessions to create for the program',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSessionItemDto)
  sessions: CreateSessionItemDto[]
} 
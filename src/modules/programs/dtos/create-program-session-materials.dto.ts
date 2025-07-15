import { SessionMaterialType } from '@common/enums'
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
  ValidateIf,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'

export class CreateSessionMaterialItemDto {
  @ApiProperty({
    example: 1,
    description: 'Session number this material belongs to',
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  session_number: number

  @ApiProperty({
    enum: SessionMaterialType,
    example: SessionMaterialType.FILE,
    description: 'Type of the session material',
  })
  @IsEnum(SessionMaterialType)
  type: SessionMaterialType

  @ApiProperty({
    example: 'Blender Character Model',
    description: 'Title of the session material',
    maxLength: 255,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string

  @ApiPropertyOptional({
    example: 'https://example.com/materials/character-model.blend',
    description: 'Path to the uploaded file (required when type is FILE)',
    maxLength: 500,
  })
  @ValidateIf(o => o.type === SessionMaterialType.FILE)
  @IsString()
  @MaxLength(500)
  file_path?: string

  @ApiPropertyOptional({
    example: 'https://youtube.com/watch?v=example',
    description: 'URL to video content (required when type is VIDEO)',
    maxLength: 500,
  })
  @ValidateIf(o => o.type === SessionMaterialType.VIDEO)
  @IsString()
  @MaxLength(500)
  video_url?: string

  @ApiPropertyOptional({
    example: 'https://blender.org/tutorials',
    description: 'External link to resources (required when type is LINK)',
    maxLength: 500,
  })
  @ValidateIf(o => o.type === SessionMaterialType.LINK)
  @IsString()
  @MaxLength(500)
  external_link?: string
}

export class CreateProgramSessionMaterialsDto {
  @ApiProperty({
    type: [CreateSessionMaterialItemDto],
    description: 'Array of session materials to create for the program',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSessionMaterialItemDto)
  materials: CreateSessionMaterialItemDto[]
} 
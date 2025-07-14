import { SessionMaterialType } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator'

export class CreateSessionMaterialDto {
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

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the session this material belongs to',
  })
  @IsUUID()
  session_id: string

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
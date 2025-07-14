import { SessionMaterialType } from '@common/enums'
import { ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator'

export class UpdateSessionMaterialDto {
  @ApiPropertyOptional({
    enum: SessionMaterialType,
    example: SessionMaterialType.FILE,
    description: 'Type of the session material',
  })
  @IsOptional()
  @IsEnum(SessionMaterialType)
  type?: SessionMaterialType

  @ApiPropertyOptional({
    example: 'Blender Character Model',
    description: 'Title of the session material',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title?: string

  @ApiPropertyOptional({
    example: 'https://example.com/materials/character-model.blend',
    description: 'Path to the uploaded file (when type is FILE)',
    maxLength: 500,
  })
  @IsOptional()
  @ValidateIf(o => o.type === SessionMaterialType.FILE)
  @IsString()
  @MaxLength(500)
  file_path?: string

  @ApiPropertyOptional({
    example: 'https://youtube.com/watch?v=example',
    description: 'URL to video content (when type is VIDEO)',
    maxLength: 500,
  })
  @IsOptional()
  @ValidateIf(o => o.type === SessionMaterialType.VIDEO)
  @IsString()
  @MaxLength(500)
  video_url?: string

  @ApiPropertyOptional({
    example: 'https://blender.org/tutorials',
    description: 'External link to resources (when type is LINK)',
    maxLength: 500,
  })
  @IsOptional()
  @ValidateIf(o => o.type === SessionMaterialType.LINK)
  @IsString()
  @MaxLength(500)
  external_link?: string
} 
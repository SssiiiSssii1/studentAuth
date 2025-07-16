import { SessionMaterialType } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator'

export class VideoItemDto {
  @ApiProperty({
    example: 'Introduction Video',
    description: 'Title of the video',
    maxLength: 255,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title: string

  @ApiProperty({
    example: 'https://youtube.com/watch?v=example',
    description: 'URL to the video',
    maxLength: 500,
  })
  @IsUrl()
  @MaxLength(500)
  video_url: string
}

export class LinkItemDto {
  @ApiProperty({
    example: 'Blender Documentation',
    description: 'Title of the link',
    maxLength: 255,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title: string

  @ApiProperty({
    example: 'https://docs.blender.org',
    description: 'URL of the link',
    maxLength: 500,
  })
  @IsUrl()
  @MaxLength(500)
  link_url: string
}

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
    example: ['materials/file1.blend', 'materials/file2.obj'],
    description:
      'Array of file paths for uploaded files (required when type is FILE)',
    type: [String],
  })
  @ValidateIf(o => o.type === SessionMaterialType.FILE)
  @IsArray()
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  file_paths?: string[]

  @ApiPropertyOptional({
    type: [VideoItemDto],
    description:
      'Array of video items with titles and URLs (required when type is VIDEO)',
  })
  @ValidateIf(o => o.type === SessionMaterialType.VIDEO)
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VideoItemDto)
  videos?: VideoItemDto[]

  @ApiPropertyOptional({
    type: [LinkItemDto],
    description:
      'Array of link items with titles and URLs (required when type is LINK)',
  })
  @ValidateIf(o => o.type === SessionMaterialType.LINK)
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LinkItemDto)
  links?: LinkItemDto[]

  // Legacy fields for backward compatibility
  @ApiPropertyOptional({
    example: 'https://example.com/materials/character-model.blend',
    description: 'Single file path (legacy - use file_paths array instead)',
    maxLength: 500,
    deprecated: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  file_path?: string

  @ApiPropertyOptional({
    example: 'https://youtube.com/watch?v=example',
    description: 'Single video URL (legacy - use videos array instead)',
    maxLength: 500,
    deprecated: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  video_url?: string

  @ApiPropertyOptional({
    example: 'https://blender.org/tutorials',
    description: 'Single external link (legacy - use links array instead)',
    maxLength: 500,
    deprecated: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  external_link?: string
}

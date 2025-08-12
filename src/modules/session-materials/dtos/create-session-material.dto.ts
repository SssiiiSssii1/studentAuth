import { StringField, UUIDField } from '@common/smart-docs'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsOptional,
  IsUrl,
  MaxLength,
  ValidateNested,
} from 'class-validator'

export class FileItemDto {
  @StringField({
    example: 'Character Model',
    description: 'Title of the file',
    minLength: 1,
    maxLength: 255,
  })
  title: string

  @ApiProperty({
    example: 'https://example.com/materials/character.blend',
    description: 'URL to the file',
    maxLength: 500,
    format: 'url'
  })
  @IsUrl()
  @MaxLength(500)
  file_url: string
}

export class VideoItemDto {
  @StringField({
    example: 'Introduction Video',
    description: 'Title of the video',
    minLength: 1,
    maxLength: 255,
  })
  title: string

  @ApiProperty({
    example: 'https://youtube.com/watch?v=example',
    description: 'URL to the video',
    maxLength: 500,
    format: 'url'
  })
  @IsUrl()
  @MaxLength(500)
  video_url: string
}

export class LinkItemDto {
  @StringField({
    example: 'Blender Documentation',
    description: 'Title of the link',
    minLength: 1,
    maxLength: 255,
  })
  title: string

  @ApiProperty({
    example: 'https://docs.blender.org',
    description: 'URL of the link',
    maxLength: 500,
    format: 'url'
  })
  @IsUrl()
  @MaxLength(500)
  link_url: string
}

export class CreateSessionMaterialDto {
  @UUIDField({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the session this material belongs to',
  })
  session_id: string

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FileItemDto)
  files?: FileItemDto[]

  @ApiPropertyOptional({
    type: [VideoItemDto],
    description: 'Array of video items with titles and URLs',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VideoItemDto)
  videos?: VideoItemDto[]

  @ApiPropertyOptional({
    type: [LinkItemDto],
    description: 'Array of link items with titles and URLs',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LinkItemDto)
  links?: LinkItemDto[]
}

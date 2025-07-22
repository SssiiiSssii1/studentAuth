import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator'

export class FileItemDto {
  @ApiProperty({
    example: 'Character Model',
    description: 'Title of the file',
    maxLength: 255,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title: string

  @ApiProperty({
    example: 'https://example.com/materials/character.blend',
    description: 'URL to the file',
    maxLength: 500,
  })
  @IsUrl()
  @MaxLength(500)
  file_url: string
}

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
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the session this material belongs to',
  })
  @IsUUID()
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

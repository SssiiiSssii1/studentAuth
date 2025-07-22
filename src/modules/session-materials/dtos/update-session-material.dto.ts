import { ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsOptional,
  ValidateNested,
} from 'class-validator'
import { VideoItemDto, LinkItemDto } from './create-session-material.dto'

export class UpdateSessionMaterialDto {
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
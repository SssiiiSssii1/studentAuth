import { UploadEntityType, UploadField } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator'
import { UploadEntity } from '../entities/upload.entity'

export class BulkDuplicateCheckDto {
  @ApiProperty({
    example: ['abc123def456...', 'def456ghi789...'],
    description: 'Array of file hashes to check for duplicates',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @MaxLength(64, { each: true })
  fileHashes: string[]
}

export class BulkDuplicateCheckResponseDto {
  @ApiProperty({
    description: 'Files that already exist in the system',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        hash: { type: 'string' },
        existingFile: { $ref: '#/components/schemas/UploadEntity' },
      },
    },
  })
  duplicates: Array<{
    hash: string
    existingFile: UploadEntity
  }>

  @ApiProperty({
    example: ['ghi789jkl012...'],
    description: 'File hashes that are new and can be uploaded',
    type: [String],
  })
  newFiles: string[]
}

export class DuplicateStatisticsDto {
  @ApiProperty({
    example: 1500,
    description: 'Total number of validated files in the system',
  })
  totalFiles: number

  @ApiProperty({
    example: 1200,
    description: 'Number of unique files (by hash)',
  })
  uniqueFiles: number

  @ApiProperty({
    example: 50,
    description: 'Number of groups of duplicate files',
  })
  duplicateGroups: number

  @ApiProperty({
    example: 300,
    description: 'Total number of duplicate files',
  })
  duplicateFiles: number

  @ApiProperty({
    example: 52428800,
    description: 'Amount of storage saved through deduplication (in bytes)',
  })
  savedStorage: number
}

export class CrossEntityDuplicateDto {
  @ApiProperty({
    example: 'abc123def456...',
    description: 'File hash that appears in multiple entities',
  })
  file_hash: string

  @ApiProperty({
    example: 3,
    description: 'Number of times this file appears',
  })
  count: number

  @ApiProperty({
    description: 'List of files with this hash',
    type: [UploadEntity],
  })
  files: UploadEntity[]
}

export class CleanupResultDto {
  @ApiProperty({
    example: 15,
    description: 'Number of files deleted from storage',
  })
  deletedFiles: number

  @ApiProperty({
    example: 15,
    description: 'Number of database records deleted',
  })
  deletedRecords: number

  @ApiProperty({
    example: 10485760,
    description: 'Amount of storage space freed (in bytes)',
  })
  savedStorage: number
}

export class FileSimilarityDto {
  @ApiProperty({
    example: 'abc123def456...',
    description: 'First file hash to compare',
  })
  @IsString()
  @MaxLength(64)
  file1Hash: string

  @ApiProperty({
    example: 'def456ghi789...',
    description: 'Second file hash to compare',
  })
  @IsString()
  @MaxLength(64)
  file2Hash: string
}

export class FileSimilarityResponseDto {
  @ApiProperty({
    example: true,
    description: 'Whether the files are considered similar',
  })
  areSimilar: boolean

  @ApiProperty({
    example: 97.5,
    description: 'Similarity percentage (0-100)',
  })
  similarity: number

  @ApiProperty({
    example: 'hamming_distance',
    description: 'Method used to calculate similarity',
  })
  method: string
}

export class PreventDuplicateUploadDto {
  @ApiProperty({
    example: 'abc123def456...',
    description: 'File hash to check',
  })
  @IsString()
  @MaxLength(64)
  fileHash: string

  @ApiProperty({
    enum: UploadEntityType,
    example: UploadEntityType.PROGRAM,
    description: 'Type of entity for the upload',
  })
  @IsEnum(UploadEntityType)
  entityType: UploadEntityType

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the entity',
  })
  @IsUUID()
  entityId: string

  @ApiPropertyOptional({
    enum: UploadField,
    example: UploadField.COURSE_CARD_PHOTO,
    description: 'Specific field for the upload',
  })
  @IsOptional()
  @IsEnum(UploadField)
  field?: UploadField
}

export class PreventDuplicateUploadResponseDto {
  @ApiProperty({
    example: true,
    description: 'Whether this is a duplicate file',
  })
  isDuplicate: boolean

  @ApiProperty({
    example: 'prevent',
    enum: ['allow', 'prevent', 'reference'],
    description: 'Recommended action for this upload',
  })
  action: 'allow' | 'prevent' | 'reference'

  @ApiPropertyOptional({
    description: 'Existing file if duplicate found',
    type: UploadEntity,
  })
  existingFile?: UploadEntity

  @ApiProperty({
    example: 'Exact duplicate for same entity and field, upload prevented',
    description: 'Human-readable message explaining the result',
  })
  message: string
} 
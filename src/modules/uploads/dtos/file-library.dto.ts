import { AbstractFilter } from '@common/abstract'
import { FileCategory, SupportedFileType, UploadField, UploadStatus } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator'
import { FindManyOptions, ILike, In, Not, IsNull } from 'typeorm'
import { UploadEntity } from '../entities/upload.entity'

export class FileLibraryFilterDto extends AbstractFilter<UploadEntity> {
  @ApiPropertyOptional({
    enum: FileCategory,
    description: 'Filter by file category',
  })
  @IsOptional()
  @IsEnum(FileCategory)
  category?: FileCategory

  @ApiPropertyOptional({
    enum: SupportedFileType,
    isArray: true,
    description: 'Filter by specific file types',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(SupportedFileType, { each: true })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  fileTypes?: SupportedFileType[]

  @ApiPropertyOptional({
    description: 'Search by filename',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  search?: string

  @ApiPropertyOptional({
    description: 'Filter by file extensions',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  extensions?: string[]

  constructor(partial: Partial<FileLibraryFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }

  override toWhereClause(): FindManyOptions<UploadEntity>['where'] {
    let where = super.toWhereClause() || {}

    // Always filter by validated status and exclude reference records (those without hash)
    where = {
      ...where,
      status: UploadStatus.VALIDATED,
      file_hash: Not(IsNull()) // Only show original files, not reference records
    }

    if (this.category) {
      where = { ...where, category: this.category }
    }

    if (this.fileTypes && this.fileTypes.length > 0) {
      // Convert SupportedFileType enum values to their string representations for MIME type filtering
      const mimeTypes = this.fileTypes.map(fileType => {
        switch (fileType) {
          case SupportedFileType.JPEG:
            return 'image/jpeg'
          case SupportedFileType.PNG:
            return 'image/png'
          case SupportedFileType.GIF:
            return 'image/gif'
          case SupportedFileType.WEBP:
            return 'image/webp'
          case SupportedFileType.PDF:
            return 'application/pdf'
          case SupportedFileType.DOC:
            return 'application/msword'
          case SupportedFileType.DOCX:
            return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          case SupportedFileType.OBJ:
          case SupportedFileType.BLEND:
          case SupportedFileType.FBX:
            return 'application/octet-stream'
          default:
            return fileType
        }
      })
      where = { ...where, file_type: In(mimeTypes) }
    }

    if (this.extensions && this.extensions.length > 0) {
      where = { ...where, extension: In(this.extensions) }
    }

    if (this.search) {
      where = {
        ...where,
        original_file_name: ILike(`%${this.search}%`)
      }
    }

    return where
  }
}

export class FileLibraryItemDto {
  @ApiProperty({
    description: 'File upload ID',
  })
  id: string

  @ApiProperty({
    description: 'Original filename',
  })
  originalFileName: string

  @ApiProperty({
    description: 'File path in storage',
  })
  filePath: string

  @ApiProperty({
    description: 'MIME type of the file',
  })
  fileType: string

  @ApiProperty({
    description: 'File size in bytes',
  })
  fileSize: number

  @ApiProperty({
    enum: FileCategory,
    description: 'File category',
  })
  category: FileCategory

  @ApiProperty({
    description: 'File extension',
  })
  extension: string

  @ApiProperty({
    description: 'File hash for deduplication',
  })
  fileHash: string

  @ApiProperty({
    description: 'Upload timestamp',
  })
  uploadedAt: Date

  @ApiPropertyOptional({
    description: 'Temporary download URL',
  })
  downloadUrl?: string
}

export class AttachFileToEntityDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'File upload ID from library',
  })
  fileId: string

  @ApiProperty({
    example: '456e4567-e89b-12d3-a456-426614174000',
    description: 'Target entity ID',
  })
  entityId: string

  @ApiPropertyOptional({
    enum: UploadField,
    example: UploadField.COURSE_CARD_PHOTO,
    description: 'Specific field for uploads',
  })
  @IsOptional()
  @IsEnum(UploadField)
  field?: UploadField
}

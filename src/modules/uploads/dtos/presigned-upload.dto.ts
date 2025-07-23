import { UploadEntityType, UploadField } from '@common/enums'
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

export class GeneratePresignedUrlDto {
  @ApiProperty({
    example: 'character-model.obj',
    description: 'Original filename with extension',
    maxLength: 255,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  fileName: string

  @ApiProperty({
    example: 'application/pdf',
    description: 'MIME type of the file',
    maxLength: 100,
  })
  @IsString()
  @MaxLength(100)
  fileType: string

  @ApiProperty({
    enum: UploadEntityType,
    example: UploadEntityType.PROGRAM,
    description: 'Type of entity this file belongs to',
  })
  @IsEnum(UploadEntityType)
  entityType: UploadEntityType

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the entity this file belongs to',
  })
  @IsUUID()
  entityId: string

  @ApiPropertyOptional({
    enum: UploadField,
    example: UploadField.COURSE_CARD_PHOTO,
    description:
      'Specific field for uploads (required for program and session entity types)',
  })
  @ValidateIf(o => o.entityType === UploadEntityType.PROGRAM || o.entityType === UploadEntityType.SESSION)
  @IsEnum(UploadField)
  field?: UploadField

  @ApiPropertyOptional({
    example: 'sha256:a1b2c3d4e5f6...',
    description: 'SHA-256 hash of the file content to check for duplicates before upload',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fileHash?: string


}

export class ConfirmUploadDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Upload ID returned from generate presigned URL',
  })
  @IsUUID()
  uploadId: string

  @ApiProperty({
    example: 'images/123e4567-e89b-12d3-a456-426614174000.jpg',
    description: 'File path in storage',
    maxLength: 500,
  })
  @IsString()
  @MaxLength(500)
  filePath: string
}

export class PresignedUrlResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Unique upload ID for tracking',
  })
  uploadId: string

  @ApiProperty({
    example:
      'https://minio.example.com/bucket/images/file.jpg?X-Amz-Algorithm=...',
    description: 'Presigned URL for direct upload to storage',
  })
  presignedUrl: string

  @ApiProperty({
    example: 'images/123e4567-e89b-12d3-a456-426614174000.jpg',
    description: 'File path in storage',
  })
  filePath: string

  @ApiProperty({
    example: 900,
    description: 'URL expiration time in seconds',
  })
  expiresIn: number
}

export class UploadStatusResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Upload ID',
  })
  uploadId: string

  @ApiProperty({
    example: 'validated',
    description: 'Current upload status',
  })
  status: string

  @ApiProperty({
    example: 'character-model.obj',
    description: 'Original filename',
  })
  originalFileName: string

  @ApiProperty({
    example: 'images/123e4567-e89b-12d3-a456-426614174000.jpg',
    description: 'File path in storage',
  })
  filePath: string

  @ApiProperty({
    example: 2048576,
    description: 'File size in bytes',
  })
  fileSize: number

  @ApiPropertyOptional({
    example: 'File type not supported',
    description: 'Rejection reason if status is rejected',
  })
  rejectionReason?: string
}

export class FileDuplicateException {
  @ApiProperty({
    example: 'FILE_DUPLICATE',
    description: 'Error code indicating this exact file already exists in the system',
  })
  code: 'FILE_DUPLICATE'

  @ApiProperty({
    example: 'This file already exists in the system',
    description: 'Error message explaining the situation',
  })
  message: string

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the existing file',
  })
  existingFileId: string

  @ApiProperty({
    example: 'character-model.obj',
    description: 'Name of the existing file',
  })
  existingFileName: string

  @ApiProperty({
    example: 'images/123e4567-e89b-12d3-a456-426614174000.jpg',
    description: 'Path of the existing file',
  })
  existingFilePath: string

  @ApiProperty({
    example: 2048576,
    description: 'Size of the existing file in bytes',
  })
  existingFileSize: number

  @ApiProperty({
    example: '2025-07-20T08:17:08.878Z',
    description: 'When the existing file was uploaded',
  })
  existingFileUploadedAt: Date

  @ApiProperty({
    example: 'sha256:abc123...',
    description: 'Hash of the file content',
  })
  fileHash: string
}

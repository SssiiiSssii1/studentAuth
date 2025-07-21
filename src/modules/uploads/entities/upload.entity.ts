import { AbstractEntity } from '@common/abstract'
import { FileCategory, UploadEntityType, UploadField, UploadStatus } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Column, Entity, Index } from 'typeorm'

@Entity('uploads')
@Index(['file_hash'], { unique: true, where: 'file_hash IS NOT NULL' })
@Index(['entity_type', 'entity_id'])
@Index(['status'])
@Index(['category'])
export class UploadEntity extends AbstractEntity {
  @ApiProperty({
    example: 'character-model.obj',
    description: 'Unique filename in storage',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255 })
  file_name: string

  @ApiProperty({
    example: 'My Character Model.obj',
    description: 'Original filename from user',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255 })
  original_file_name: string

  @ApiProperty({
    example: 'design-assets/01234567-89ab-7def-0123-456789abcdef.obj',
    description: 'Full path in storage',
    maxLength: 500,
  })
  @Column({ type: 'varchar', length: 500 })
  file_path: string

  @ApiProperty({
    example: 'text/plain',
    description: 'MIME type of the file',
    maxLength: 100,
  })
  @Column({ type: 'varchar', length: 100 })
  file_type: string

  @ApiProperty({
    example: 2048576,
    description: 'File size in bytes',
  })
  @Column({ type: 'bigint', nullable: true })
  file_size: number

  @ApiProperty({
    example: 'abc123def456789...',
    description: 'SHA256 hash for deduplication',
    maxLength: 64,
  })
  @Column({ type: 'varchar', length: 64, nullable: true, unique: true })
  file_hash: string

  @ApiProperty({
    enum: UploadStatus,
    example: UploadStatus.VALIDATED,
    description: 'Current upload status',
  })
  @Column({
    type: 'enum',
    enum: UploadStatus,
    default: UploadStatus.PENDING,
  })
  status: UploadStatus

  @ApiProperty({
    enum: UploadEntityType,
    example: UploadEntityType.PROGRAM,
    description: 'Type of entity this file belongs to',
  })
  @Column({
    type: 'enum',
    enum: UploadEntityType,
  })
  entity_type: UploadEntityType

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the entity this file belongs to',
  })
  @Column({ type: 'uuid' })
  entity_id: string

  @ApiPropertyOptional({
    enum: UploadField,
    example: UploadField.COURSE_CARD_PHOTO,
    description: 'Specific field for uploads',
  })
  @Column({
    type: 'enum',
    enum: UploadField,
    nullable: true,
  })
  field: UploadField

  @ApiPropertyOptional({
    enum: FileCategory,
    example: FileCategory.IMAGE,
    description: 'Category of the file',
  })
  @Column({
    type: 'enum',
    enum: FileCategory,
    nullable: true,
  })
  category: FileCategory

  @ApiPropertyOptional({
    example: 'obj',
    description: 'File extension',
    maxLength: 10,
  })
  @Column({ type: 'varchar', length: 10, nullable: true })
  extension: string

  @ApiPropertyOptional({
    example: 'File validation failed: Invalid file type',
    description: 'Reason for rejection if status is rejected',
  })
  @Column({ type: 'text', nullable: true })
  rejection_reason: string

  @ApiProperty({
    example: '2024-01-15T10:30:00Z',
    description: 'When the file was uploaded',
  })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  uploaded_at: Date

  @ApiPropertyOptional({
    example: '2024-01-15T10:35:00Z',
    description: 'When the file was validated',
  })
  @Column({ type: 'timestamp', nullable: true })
  validated_at: Date

  @ApiProperty({
    example: 1,
    description: 'Number of times this file has been referenced/used',
    default: 1,
  })
  @Column({ type: 'int', default: 1 })
  usage_count: number

  @ApiProperty({
    example: false,
    description: 'Whether the presigned URL has been used for upload',
    default: false,
  })
  @Column({ type: 'boolean', default: false })
  presigned_url_used: boolean

  @ApiProperty({
    example: '2024-01-15T10:45:00Z',
    description: 'When the presigned URL expires',
  })
  @Column({ type: 'timestamp', nullable: true })
  presigned_url_expires_at: Date
}

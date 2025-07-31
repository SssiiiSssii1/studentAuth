import { AbstractEntity } from '@common/abstract'
import { FileCategory, UploadEntityType, UploadField, UploadStatus } from '@common/enums'
import { Column, Entity, Index } from 'typeorm'

@Entity('uploads')
@Index(['file_hash'], { unique: true, where: 'file_hash IS NOT NULL' })
@Index(['entity_type', 'entity_id'])
@Index(['status'])
@Index(['category'])
export class UploadEntity extends AbstractEntity {
  @Column({ type: 'varchar', length: 255 })
  file_name: string

  @Column({ type: 'varchar', length: 255 })
  original_file_name: string

  @Column({ type: 'varchar', length: 500 })
  file_path: string

  @Column({ type: 'varchar', length: 100 })
  file_type: string

  @Column({ type: 'bigint', nullable: true })
  file_size: number

  @Column({ type: 'varchar', length: 64, nullable: true, unique: true })
  file_hash: string

  @Column({
    type: 'enum',
    enum: UploadStatus,
    default: UploadStatus.PENDING,
  })
  status: UploadStatus

  @Column({
    type: 'enum',
    enum: UploadEntityType,
  })
  entity_type: UploadEntityType

  @Column({ type: 'uuid' })
  entity_id: string

  @Column({
    type: 'enum',
    enum: UploadField,
    nullable: true,
  })
  field: UploadField

  @Column({
    type: 'enum',
    enum: FileCategory,
    nullable: true,
  })
  category: FileCategory

  @Column({ type: 'varchar', length: 10, nullable: true })
  extension: string

  @Column({ type: 'text', nullable: true })
  rejection_reason: string

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  uploaded_at: Date

  @Column({ type: 'timestamp', nullable: true })
  validated_at: Date

  @Column({ type: 'int', default: 1 })
  usage_count: number

  @Column({ type: 'boolean', default: false })
  presigned_url_used: boolean

  @Column({ type: 'timestamp', nullable: true })
  presigned_url_expires_at: Date
}

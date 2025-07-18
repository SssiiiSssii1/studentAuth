import { UploadStatus } from '@common/enums'
import { ApiProperty } from '@nestjs/swagger'
import { Column } from 'typeorm'

export interface FileTrackingFields {
  getFileHash(fieldName: string): string | null
  setFileHash(fieldName: string, hash: string): void
  getFileStatus(fieldName: string): UploadStatus | null
  setFileStatus(fieldName: string, status: UploadStatus): void
}

export function createFileTrackingColumns(fieldName: string) {
  return {
    [`${fieldName}_hash`]: {
      type: 'varchar',
      length: 64,
      nullable: true,
    },
    [`${fieldName}_status`]: {
      type: 'enum',
      enum: UploadStatus,
      nullable: true,
    },
  }
}

export function FileTrackingMixin<T extends { new(...args: any[]): {} }>(Base: T) {
  class FileTrackingClass extends Base implements FileTrackingFields {
    getFileHash(fieldName: string): string | null {
      const hashField = `${fieldName}_hash`
      return (this as any)[hashField] || null
    }

    setFileHash(fieldName: string, hash: string): void {
      const hashField = `${fieldName}_hash`
        ; (this as any)[hashField] = hash
    }

    getFileStatus(fieldName: string): UploadStatus | null {
      const statusField = `${fieldName}_status`
      return (this as any)[statusField] || null
    }

    setFileStatus(fieldName: string, status: UploadStatus): void {
      const statusField = `${fieldName}_status`
        ; (this as any)[statusField] = status
    }
  }

  return FileTrackingClass
}

export const FileTrackingDecorators = {
  Hash: (fieldName: string, description: string) => {
    const hashFieldName = `${fieldName}_hash`
    return (target: any, propertyKey: string) => {
      ApiProperty({
        example: 'abc123def456789...',
        description: `Hash of ${description} for deduplication`,
        required: false,
        maxLength: 64,
      })(target, propertyKey)

      Column({ type: 'varchar', length: 64, nullable: true })(target, propertyKey)
    }
  },

  Status: (fieldName: string, description: string) => {
    return (target: any, propertyKey: string) => {
      ApiProperty({
        enum: UploadStatus,
        example: UploadStatus.VALIDATED,
        description: `Validation status of ${description}`,
        required: false,
      })(target, propertyKey)

      Column({
        type: 'enum',
        enum: UploadStatus,
        nullable: true,
      })(target, propertyKey)
    }
  },
} 
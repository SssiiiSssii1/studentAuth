import { FileCategory, StorageLocation, SupportedFileType } from '@common/enums'
import { StorageService } from '@common/services'
import { Injectable } from '@nestjs/common'
import { UploadRepository } from '../repositories/upload.repository'
import { BaseUploadService, FileValidationConfig } from './base-upload.service'

@Injectable()
export class DocumentUploadService extends BaseUploadService {
  constructor(
    storageService: StorageService,
    uploadRepository: UploadRepository,
  ) {
    super(storageService, uploadRepository)
  }

  getValidationConfig(): FileValidationConfig {
    return {
      category: FileCategory.DOCUMENT,
      allowedTypes: [
        SupportedFileType.PDF,
        SupportedFileType.DOCX,
        SupportedFileType.DOC,
      ],
      maxSizeBytes: 75 * 1024 * 1024, // 75MB
      storageLocation: StorageLocation.DOCUMENTS,
    }
  }
}

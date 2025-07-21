import { FileCategory, StorageLocation, SupportedFileType } from '@common/enums'
import { StorageService } from '@common/services'
import { Injectable } from '@nestjs/common'
import { UploadRepository } from '../repositories/upload.repository'
import { BaseUploadService, FileValidationConfig } from './base-upload.service'

@Injectable()
export class ImageUploadService extends BaseUploadService {
  constructor(
    storageService: StorageService,
    uploadRepository: UploadRepository,
  ) {
    super(storageService, uploadRepository)
  }

  getValidationConfig(): FileValidationConfig {
    return {
      category: FileCategory.IMAGE,
      allowedTypes: [
        SupportedFileType.JPEG,
        SupportedFileType.PNG,
        SupportedFileType.GIF,
        SupportedFileType.WEBP,
      ],
      maxSizeBytes: 15 * 1024 * 1024, // 15MB
      storageLocation: StorageLocation.IMAGES,
    }
  }
}

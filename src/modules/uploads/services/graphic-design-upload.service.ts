import { FileCategory, StorageLocation, SupportedFileType } from '@common/enums'
import { StorageService } from '@common/services'
import { Injectable } from '@nestjs/common'
import { UploadRepository } from '../repositories/upload.repository'
import { BaseUploadService, FileValidationConfig } from './base-upload.service'

@Injectable()
export class GraphicDesignUploadService extends BaseUploadService {
  constructor(
    storageService: StorageService,
    uploadRepository: UploadRepository,
  ) {
    super(storageService, uploadRepository)
  }

  getValidationConfig(): FileValidationConfig {
    return {
      category: FileCategory.DESIGN_ASSET,
      allowedTypes: [
        SupportedFileType.OBJ,
        SupportedFileType.BLEND,
        SupportedFileType.FBX,
      ],
      maxSizeBytes: 150 * 1024 * 1024, // 150MB
      storageLocation: StorageLocation.DESIGN_ASSETS,
    }
  }
}

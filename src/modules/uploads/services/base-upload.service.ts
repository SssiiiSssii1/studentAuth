import { FileCategory, StorageLocation, SupportedFileType } from '@common/enums'
import { StorageService } from '@common/services'
import { Injectable, Logger } from '@nestjs/common'
import { createHash } from 'crypto'
import { UploadRepository } from '../repositories/upload.repository'

export interface FileValidationConfig {
  category: FileCategory
  allowedTypes: SupportedFileType[]
  maxSizeBytes: number
  storageLocation: StorageLocation
}

export interface FileValidationResult {
  isValid: boolean
  fileType?: string
  fileSize?: number
  category?: FileCategory
  reason?: string
  hash?: string
}

@Injectable()
export abstract class BaseUploadService {
  protected readonly logger = new Logger(this.constructor.name)

  constructor(
    protected readonly storageService: StorageService,
    protected readonly uploadRepository: UploadRepository,
  ) { }

  abstract getValidationConfig(): FileValidationConfig

  protected generateFileHash(buffer: Buffer): string {
    return createHash('sha256').update(buffer).digest('hex')
  }

  protected generateUniqueFileName(
    originalFileName: string,
    uploadId: string,
  ): string {
    const extension = originalFileName.split('.').pop() || 'file'
    return `${uploadId}.${extension}`
  }

  protected generateFilePath(
    uniqueFileName: string,
    storageLocation: StorageLocation,
  ): string {
    return `${storageLocation}/${uniqueFileName}`
  }

  protected getFileExtension(fileName: string): string {
    return fileName.split('.').pop()?.toLowerCase() || ''
  }

  protected mapMimeTypeToFileType(
    mimeType: string,
    extension: string,
  ): SupportedFileType | null {
    // Handle special cases where extension matters more than MIME type
    if (extension === 'obj') {
      return SupportedFileType.OBJ
    }
    if (extension === 'blend') {
      return SupportedFileType.BLEND
    }
    if (extension === 'fbx') {
      return SupportedFileType.FBX
    }

    // Standard MIME type mapping
    const mimeTypeMap: Record<string, SupportedFileType> = {
      'image/jpeg': SupportedFileType.JPEG,
      'image/png': SupportedFileType.PNG,
      'image/gif': SupportedFileType.GIF,
      'image/webp': SupportedFileType.WEBP,
      'application/pdf': SupportedFileType.PDF,
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        SupportedFileType.DOCX,
      'application/msword': SupportedFileType.DOC,
    }

    return mimeTypeMap[mimeType] || null
  }

  async validateFile(filePath: string): Promise<FileValidationResult> {
    const config = this.getValidationConfig()

    try {
      this.logger.log(`Starting validation for file: ${filePath}`)

      // Get file stats and buffer - use the correct storage location from config
      const fileBuffer = await this.storageService.readFileToBuffer(filePath, config.storageLocation)
      const fileSize = fileBuffer.length

      this.logger.log(`File size: ${fileSize} bytes`)

      // Check file size
      if (fileSize > config.maxSizeBytes) {
        return {
          isValid: false,
          fileSize,
          reason: `File size ${fileSize} bytes exceeds limit of ${config.maxSizeBytes} bytes`,
        }
      }

      // Generate file hash
      const hash = this.generateFileHash(fileBuffer)
      this.logger.log(`Generated file hash: ${hash.substring(0, 16)}...`)

      // Get file extension from path
      const extension = this.getFileExtension(filePath)

      // Detect file type (we'll implement this based on your testing app's logic)
      const detectedFileType = await this.detectFileType(fileBuffer, extension)

      if (!detectedFileType) {
        return {
          isValid: false,
          fileSize,
          hash,
          reason: 'Could not determine file type',
        }
      }

      // Check if file type is allowed
      if (!config.allowedTypes.includes(detectedFileType)) {
        return {
          isValid: false,
          fileSize,
          fileType: detectedFileType,
          hash,
          reason: `File type ${detectedFileType} not allowed for ${config.category}`,
        }
      }

      this.logger.log(`File validation successful: ${detectedFileType}`)
      return {
        isValid: true,
        fileType: detectedFileType,
        fileSize,
        category: config.category,
        hash,
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error'
      this.logger.error(`File validation failed: ${errorMessage}`)
      return {
        isValid: false,
        reason: `Validation error: ${errorMessage}`,
      }
    }
  }

  private async detectFileType(
    buffer: Buffer,
    extension: string,
  ): Promise<SupportedFileType | null> {
    // Simple file type detection based on magic bytes and extension
    // This is a simplified version - you might want to use a library like 'file-type'

    // Check magic bytes for common formats
    const magicBytes = buffer.slice(0, 8)

    // PDF magic bytes: %PDF
    if (magicBytes.slice(0, 4).toString() === '%PDF') {
      return SupportedFileType.PDF
    }

    // PNG magic bytes: 89 50 4E 47
    if (
      magicBytes[0] === 0x89 &&
      magicBytes[1] === 0x50 &&
      magicBytes[2] === 0x4e &&
      magicBytes[3] === 0x47
    ) {
      return SupportedFileType.PNG
    }

    // JPEG magic bytes: FF D8 FF
    if (
      magicBytes[0] === 0xff &&
      magicBytes[1] === 0xd8 &&
      magicBytes[2] === 0xff
    ) {
      return SupportedFileType.JPEG
    }

    // GIF magic bytes: GIF87a or GIF89a
    if (
      magicBytes.slice(0, 6).toString() === 'GIF87a' ||
      magicBytes.slice(0, 6).toString() === 'GIF89a'
    ) {
      return SupportedFileType.GIF
    }

    // WebP magic bytes: RIFF...WEBP
    if (
      magicBytes.slice(0, 4).toString() === 'RIFF' &&
      magicBytes.slice(8, 12).toString() === 'WEBP'
    ) {
      return SupportedFileType.WEBP
    }

    // ZIP-based files (DOCX, etc.) magic bytes: PK
    if (magicBytes[0] === 0x50 && magicBytes[1] === 0x4b) {
      // For ZIP-based files, check the extension to determine type
      if (extension === 'docx') {
        return SupportedFileType.DOCX
      }
      if (extension === 'doc') {
        return SupportedFileType.DOC
      }
    }

    // Legacy DOC magic bytes: D0 CF 11 E0 A1 B1 1A E1 (MS Office compound document)
    if (
      magicBytes[0] === 0xd0 &&
      magicBytes[1] === 0xcf &&
      magicBytes[2] === 0x11 &&
      magicBytes[3] === 0xe0 &&
      magicBytes[4] === 0xa1 &&
      magicBytes[5] === 0xb1 &&
      magicBytes[6] === 0x1a &&
      magicBytes[7] === 0xe1
    ) {
      return SupportedFileType.DOC
    }

    // For other types, rely on extension
    return this.mapMimeTypeToFileType('', extension)
  }

  async generatePresignedUrl(
    fileName: string,
    uploadId: string,
  ): Promise<string> {
    const config = this.getValidationConfig()
    const uniqueFileName = this.generateUniqueFileName(fileName, uploadId)
    const filePath = this.generateFilePath(
      uniqueFileName,
      config.storageLocation,
    )

    return this.storageService.generateSignedUrlForUpload(
      filePath,
      config.storageLocation,
      15,
    )
  }

  async checkDuplicateByHash(hash: string): Promise<boolean> {
    const existingFiles = await this.uploadRepository.findDuplicatesByHash(hash)
    return existingFiles.length > 0
  }
}

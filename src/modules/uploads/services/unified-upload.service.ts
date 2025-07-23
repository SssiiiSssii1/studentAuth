import { FileCategory, UploadEntityType, UploadField, UploadStatus } from '@common/enums'
import { StorageService } from '@common/services'
import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common'
import { createHash } from 'crypto'
import { IsNull } from 'typeorm'
import { v7 as uuidv7 } from 'uuid'
import { ProgramRepository } from '../../programs/repositories/program.repository'
import { SessionMaterialRepository } from '../../session-materials/repositories/session-material.repository'
import { SessionMaterialService } from '../../session-materials/services/session-material.service'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import {
  ConfirmUploadDto,
  FileDuplicateException,
  GeneratePresignedUrlDto,
  PresignedUrlResponseDto,
} from '../dtos'
import { UploadEntity } from '../entities/upload.entity'
import { UploadRepository } from '../repositories/upload.repository'
import { BaseUploadService } from './base-upload.service'
import { DocumentUploadService } from './document-upload.service'
import { GraphicDesignUploadService } from './graphic-design-upload.service'
import { ImageUploadService } from './image-upload.service'

@Injectable()
export class UnifiedUploadService {
  private readonly logger = new Logger(UnifiedUploadService.name)

  constructor(
    private readonly uploadRepository: UploadRepository,
    private readonly imageUploadService: ImageUploadService,
    private readonly documentUploadService: DocumentUploadService,
    private readonly graphicDesignUploadService: GraphicDesignUploadService,
    private readonly storageService: StorageService,
    private readonly programRepository: ProgramRepository,
    private readonly sessionMaterialRepository: SessionMaterialRepository,
    private readonly sessionMaterialService: SessionMaterialService,
    private readonly sessionRepository: SessionRepository,
  ) { }

  private getServiceByFileType(fileName: string, mimeType: string): BaseUploadService {
    const extension = fileName.split('.').pop()?.toLowerCase() || ''

    // Image files
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp']
    const imageMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

    if (imageExtensions.includes(extension) || imageMimeTypes.includes(mimeType)) {
      return this.imageUploadService
    }

    // Document files
    const documentExtensions = ['pdf', 'doc', 'docx']
    const documentMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]

    if (documentExtensions.includes(extension) || documentMimeTypes.includes(mimeType)) {
      return this.documentUploadService
    }

    // Design asset files
    const designExtensions = ['obj', 'blend', 'fbx']

    if (designExtensions.includes(extension)) {
      return this.graphicDesignUploadService
    }

    throw new BadRequestException(`Unsupported file type: ${extension || mimeType}`)
  }

  private validateUploadRequest(dto: GeneratePresignedUrlDto): void {
    // Validate program-specific uploads
    if (dto.entityType === UploadEntityType.PROGRAM) {
      if (!dto.field) {
        throw new BadRequestException('field is required for program uploads')
      }

      // Validate field-specific file types
      const extension = dto.fileName.split('.').pop()?.toLowerCase() || ''

      if (dto.field === UploadField.COURSE_CARD_PHOTO) {
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp']
        if (!imageExtensions.includes(extension)) {
          throw new BadRequestException('course_card_photo must be an image file')
        }
      }

      if (dto.field === UploadField.COURSE_DETAILS_GIF) {
        if (extension !== 'gif') {
          throw new BadRequestException('course_details_gif must be a GIF file')
        }
      }
    }

    // Validate session-specific uploads
    if (dto.entityType === UploadEntityType.SESSION) {
      if (!dto.field) {
        throw new BadRequestException('field is required for session uploads')
      }

      const extension = dto.fileName.split('.').pop()?.toLowerCase() || ''

      if (dto.field === UploadField.SESSION_THUMBNAIL) {
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp']
        if (!imageExtensions.includes(extension)) {
          throw new BadRequestException('session_thumbnail must be an image file')
        }
      }
    }

    // Validate session material uploads
    if (dto.entityType === UploadEntityType.SESSION_MATERIAL) {
      const service = this.getServiceByFileType(dto.fileName, dto.fileType)
      if (!service) {
        throw new BadRequestException('File type not supported for session materials')
      }
    }
  }

  private async validateEntityExists(
    entityType: UploadEntityType,
    entityId: string,
  ): Promise<void> {
    if (entityType === UploadEntityType.PROGRAM) {
      const program = await this.programRepository.findOneBy({ id: entityId })
      if (!program) {
        throw new NotFoundException(`Program with ID ${entityId} not found`)
      }
    } else if (entityType === UploadEntityType.SESSION) {
      const session = await this.sessionRepository.findOneBy({ id: entityId })
      if (!session) {
        throw new NotFoundException(`Session with ID ${entityId} not found`)
      }
    } else if (entityType === UploadEntityType.SESSION_MATERIAL) {
      // For session materials, entityId should be a session ID
      const session = await this.sessionRepository.findOneBy({ id: entityId })
      if (!session) {
        throw new NotFoundException(`Session with ID ${entityId} not found`)
      }
    }
  }

  async generatePresignedUrl(dto: GeneratePresignedUrlDto): Promise<PresignedUrlResponseDto> {
    this.logger.log(`Generating presigned URL for ${dto.fileName}`)

    // Validate the upload request
    try {
      this.validateUploadRequest(dto)
    } catch (error) {
      this.logger.error(`Upload request validation failed`, error)
      throw error
    }

    // Validate entity exists
    try {
      await this.validateEntityExists(dto.entityType, dto.entityId)
    } catch (error) {
      this.logger.error(`Entity validation failed for ${dto.entityType}:${dto.entityId}`, error)
      throw error
    }

    // Check for duplicate file content if hash is provided
    if (dto.fileHash) {
      const existingFile = await this.uploadRepository.findOne({
        where: {
          file_hash: dto.fileHash,
          status: UploadStatus.VALIDATED,
        },
      })

      if (existingFile) {
        this.logger.log(`Duplicate file detected by hash: ${existingFile.original_file_name}`)

        const duplicateException = new FileDuplicateException()
        Object.assign(duplicateException, {
          code: 'FILE_DUPLICATE' as const,
          message: 'This file already exists in the system',
          existingFileId: existingFile.id,
          existingFileName: existingFile.original_file_name,
          existingFilePath: existingFile.file_path,
          existingFileSize: existingFile.file_size,
          existingFileUploadedAt: existingFile.uploaded_at,
          fileHash: existingFile.file_hash,
        })

        throw new BadRequestException(duplicateException)
      }
    }

    // Additional duplicate check by filename and context
    // This helps catch duplicates even when hash is not provided
    await this.checkFilenameBasedDuplicates(dto)

    // Get appropriate service and generate presigned URL
    const uploadService = this.getServiceByFileType(dto.fileName, dto.fileType)
    const uploadId = uuidv7()

    const presignedUrl = await uploadService.generatePresignedUrl(dto.fileName, uploadId)

    const config = uploadService.getValidationConfig()
    const uniqueFileName = uploadService['generateUniqueFileName'](dto.fileName, uploadId)
    const filePath = uploadService['generateFilePath'](uniqueFileName, config.storageLocation)

    // Calculate expiration time (15 minutes from now)
    const expiresAt = new Date()
    expiresAt.setMinutes(expiresAt.getMinutes() + 15)

    // Store upload record in database
    const uploadEntity = this.uploadRepository.create({
      id: uploadId,
      file_name: uniqueFileName,
      original_file_name: dto.fileName,
      file_path: filePath,
      file_type: dto.fileType,
      entity_type: dto.entityType,
      entity_id: dto.entityId,
      field: dto.field,
      status: UploadStatus.PENDING,
      uploaded_at: new Date(),
      extension: dto.fileName.split('.').pop()?.toLowerCase() || '',
      presigned_url_used: false,
      presigned_url_expires_at: expiresAt,
    })

    try {
      await this.uploadRepository.save(uploadEntity)
    } catch (error) {
      this.logger.error(`Failed to save upload record`, error)
      throw error
    }

    this.logger.log(`Generated presigned URL for ${dto.fileName} (${uploadId})`)

    return {
      uploadId,
      presignedUrl,
      filePath,
      expiresIn: 900, // 15 minutes
    }
  }

  async confirmUpload(dto: ConfirmUploadDto): Promise<void> {
    this.logger.log(`Confirming upload: ${dto.uploadId}`)

    // Get upload record from database
    const uploadRecord = await this.uploadRepository.findOne({
      where: { id: dto.uploadId },
    })
    if (!uploadRecord) {
      this.logger.error(`Upload record not found: ${dto.uploadId}`)
      throw new NotFoundException('Upload record not found')
    }

    if (uploadRecord.status !== UploadStatus.PENDING) {
      this.logger.error(`Upload already processed: ${uploadRecord.status}`)
      throw new BadRequestException(`Upload already processed with status: ${uploadRecord.status}`)
    }

    // Check if presigned URL has expired
    if (
      uploadRecord.presigned_url_expires_at &&
      uploadRecord.presigned_url_expires_at < new Date()
    ) {
      this.logger.error(`Presigned URL expired for upload: ${dto.uploadId}`)

      // Mark as rejected and clean up
      await this.uploadRepository.update(dto.uploadId, {
        status: UploadStatus.REJECTED,
        rejection_reason: 'Presigned URL has expired',
      })

      throw new BadRequestException('Presigned URL has expired. Please generate a new one.')
    }

    // Check if presigned URL has already been used
    if (uploadRecord.presigned_url_used) {
      this.logger.error(`Presigned URL already used for upload: ${dto.uploadId}`)
      throw new BadRequestException(
        'This presigned URL has already been used. Please generate a new one.',
      )
    }

    // Re-validate that the entity still exists before processing the upload
    try {
      await this.validateEntityExists(uploadRecord.entity_type, uploadRecord.entity_id)
    } catch (error) {
      this.logger.warn(
        `Entity ${uploadRecord.entity_type}:${uploadRecord.entity_id} no longer exists`,
      )

      // Mark upload as rejected and clean up
      await this.uploadRepository.update(dto.uploadId, {
        status: UploadStatus.REJECTED,
        rejection_reason: `Associated ${uploadRecord.entity_type.toLowerCase()} entity no longer exists`,
      })

      try {
        await this.storageService.deleteFile(dto.filePath, 'default')
      } catch (deleteError) {
        this.logger.error(`Failed to delete orphaned file`, deleteError)
      }

      throw new BadRequestException(
        `Cannot confirm upload: associated ${uploadRecord.entity_type.toLowerCase()} entity no longer exists`,
      )
    }

    // Get appropriate service and validate file
    const uploadService = this.getServiceByFileType(
      uploadRecord.original_file_name,
      uploadRecord.file_type,
    )

    const validationResult = await uploadService.validateFile(dto.filePath)

    if (!validationResult.isValid) {
      this.logger.error(`File validation failed: ${validationResult.reason}`)

      // Update status to rejected
      await this.uploadRepository.update(dto.uploadId, {
        status: UploadStatus.REJECTED,
        rejection_reason: validationResult.reason,
      })

      // Delete the invalid file from storage
      try {
        await this.storageService.deleteFile(dto.filePath, 'default')
      } catch (error) {
        this.logger.error(`Failed to delete invalid file`, error)
      }

      throw new BadRequestException(`File validation failed: ${validationResult.reason}`)
    }

    // Check for duplicates as fallback (in case hash wasn't provided during presigned URL generation)
    if (validationResult.hash) {
      const existingFile = await this.uploadRepository.findOne({
        where: {
          file_hash: validationResult.hash,
          status: UploadStatus.VALIDATED,
        },
      })

      if (existingFile) {
        this.logger.log(
          `Duplicate file detected during confirmation: ${existingFile.original_file_name}`,
        )

        // Clean up duplicate file and record
        try {
          await this.storageService.deleteFile(dto.filePath, 'default')
          await this.uploadRepository.delete(dto.uploadId)
        } catch (error) {
          this.logger.error(`Failed to cleanup duplicate file`, error)
        }

        const duplicateException = new FileDuplicateException()
        Object.assign(duplicateException, {
          code: 'FILE_DUPLICATE' as const,
          message: 'This file already exists in the system',
          existingFileId: existingFile.id,
          existingFileName: existingFile.original_file_name,
          existingFilePath: existingFile.file_path,
          existingFileSize: existingFile.file_size,
          existingFileUploadedAt: existingFile.uploaded_at,
          fileHash: existingFile.file_hash,
        })

        throw new BadRequestException(duplicateException)
      }
    }

    // For programs, also check if there's already a file for the same field
    if (uploadRecord.entity_type === UploadEntityType.PROGRAM && uploadRecord.field) {
      const existingFieldFile = await this.uploadRepository.findOne({
        where: {
          entity_type: UploadEntityType.PROGRAM,
          entity_id: uploadRecord.entity_id,
          field: uploadRecord.field,
          status: UploadStatus.VALIDATED,
        },
      })

      if (existingFieldFile && existingFieldFile.id !== dto.uploadId) {
        try {
          const oldUploadService = this.getServiceByFileType(
            existingFieldFile.original_file_name,
            existingFieldFile.file_type,
          )
          const oldConfig = oldUploadService.getValidationConfig()

          await this.storageService.deleteFile(
            existingFieldFile.file_path,
            oldConfig.storageLocation,
          )
        } catch (error) {
          this.logger.error(`Failed to delete old file from storage`, error)
        }

        // Delete the old upload record
        try {
          await this.uploadRepository.delete(existingFieldFile.id)
        } catch (error) {
          this.logger.error(`Failed to delete old upload record`, error)
        }
      } else {
        this.logger.log(`No existing file found for field ${uploadRecord.field}`)
      }
    }

    // Update upload record with validation results
    try {
      await this.uploadRepository.update(dto.uploadId, {
        status: UploadStatus.VALIDATED,
        file_size: validationResult.fileSize || 0,
        file_hash: validationResult.hash || '',
        category: validationResult.category || FileCategory.DOCUMENT,
        validated_at: new Date(),
        presigned_url_used: true, // Mark presigned URL as used
      })
    } catch (error) {
      this.logger.error(`Failed to update upload record`, error)
      throw error
    }

    // Get updated record and update target entity
    const updatedRecord = await this.uploadRepository.findOne({
      where: { id: dto.uploadId },
    })

    if (updatedRecord) {
      try {
        await this.updateTargetEntity(updatedRecord)
      } catch (error) {
        this.logger.error(`Failed to update target entity`, error)
        throw error
      }
    } else {
      this.logger.error(`Could not fetch updated record for entity update`)
    }

    this.logger.log(`Upload confirmed successfully: ${uploadRecord.original_file_name}`)
  }

  async deleteFile(uploadId: string): Promise<{ success: boolean; message: string }> {
    // Find the upload record
    const uploadRecord = await this.uploadRepository.findOne({
      where: { id: uploadId },
    })

    if (!uploadRecord) {
      this.logger.error(`Upload record not found: ${uploadId}`)
      throw new NotFoundException('File not found')
    }

    // Check if this is an original file (has hash) or a reference (no hash)
    const isOriginalFile = uploadRecord.file_hash !== null

    if (isOriginalFile) {
      // Check if other files reference this one
      const referenceFiles = await this.uploadRepository.find({
        where: {
          file_path: uploadRecord.file_path,
          file_hash: IsNull(), // Reference files have no hash
        },
      })

      if (referenceFiles.length > 0) {
        this.logger.log(`Cannot delete file with ${referenceFiles.length} reference(s)`)
        throw new BadRequestException(
          `Cannot delete this file as it is referenced by ${referenceFiles.length} other entity(ies). Delete the references first.`,
        )
      }

      // Delete from storage
      try {
        const uploadService = this.getServiceByFileType(
          uploadRecord.original_file_name,
          uploadRecord.file_type,
        )
        const config = uploadService.getValidationConfig()

        await this.storageService.deleteFile(uploadRecord.file_path, config.storageLocation)
      } catch (error) {
        this.logger.error(`Failed to delete file from storage`, error)
        throw error
      }
    } else {
      this.logger.log(`This is a reference file, no storage deletion needed`)
    }

    // Clear the field in the target entity
    if (uploadRecord.entity_type === UploadEntityType.PROGRAM && uploadRecord.field) {
      try {
        const program = await this.programRepository.findOneBy({
          id: uploadRecord.entity_id,
        })
        if (program) {
          const updateData: Partial<any> = {}
          updateData[uploadRecord.field] = null
          await this.programRepository.update(uploadRecord.entity_id, updateData)
        }
      } catch (error) {
        this.logger.error(`Failed to clear field in program`, error)
      }
    } else if (uploadRecord.entity_type === UploadEntityType.SESSION && uploadRecord.field) {
      try {
        const session = await this.sessionRepository.findOneBy({
          id: uploadRecord.entity_id,
        })
        if (session) {
          const updateData: Partial<any> = {}
          if (uploadRecord.field === UploadField.SESSION_THUMBNAIL) {
            updateData['thumbnail'] = null
          }
          await this.sessionRepository.update(uploadRecord.entity_id, updateData)
        }
      } catch (error) {
        this.logger.error(`Failed to clear field in session`, error)
      }
    }

    // Delete the upload record
    try {
      await this.uploadRepository.delete(uploadId)
    } catch (error) {
      this.logger.error(`Failed to delete upload record`, error)
      throw error
    }

    this.logger.log(`File deleted successfully: ${uploadRecord.original_file_name}`)
    return {
      success: true,
      message: 'File deleted successfully',
    }
  }

  private async checkForDuplicate(hash: string, currentUploadId: string): Promise<boolean> {
    const duplicates = await this.uploadRepository.findDuplicatesByHash(hash, currentUploadId)

    return duplicates.length > 0
  }

  private async checkFilenameBasedDuplicates(dto: GeneratePresignedUrlDto): Promise<void> {
    // Check for files with the same name in similar contexts
    const whereConditions = {
      original_file_name: dto.fileName,
      status: UploadStatus.VALIDATED,
    }

    // For program/session uploads with specific fields, check field-specific duplicates
    if (
      dto.field &&
      (dto.entityType === UploadEntityType.PROGRAM || dto.entityType === UploadEntityType.SESSION)
    ) {
      const existingFieldFile = await this.uploadRepository.findOne({
        where: {
          ...whereConditions,
          entity_type: dto.entityType,
          entity_id: dto.entityId,
          field: dto.field,
        },
      })

      if (existingFieldFile) {
        this.logger.log(
          `File with same name already exists for ${dto.entityType} ${dto.entityId} field ${dto.field}: ${dto.fileName}`,
        )

        const duplicateException = new FileDuplicateException()
        Object.assign(duplicateException, {
          code: 'FILE_DUPLICATE' as const,
          message: 'A file with this name already exists for this field',
          existingFileId: existingFieldFile.id,
          existingFileName: existingFieldFile.original_file_name,
          existingFilePath: existingFieldFile.file_path,
          existingFileSize: existingFieldFile.file_size,
          existingFileUploadedAt: existingFieldFile.uploaded_at,
          fileHash: existingFieldFile.file_hash,
        })

        throw new BadRequestException(duplicateException)
      }
    }

    // For session materials, check for files with same name in the same session
    if (dto.entityType === UploadEntityType.SESSION_MATERIAL) {
      const existingSessionFile = await this.uploadRepository.findOne({
        where: {
          ...whereConditions,
          entity_type: UploadEntityType.SESSION_MATERIAL,
          entity_id: dto.entityId, // This could be session ID or session material ID
        },
      })

      if (existingSessionFile) {
        this.logger.log(`File with same name already exists in session materials: ${dto.fileName}`)

        const duplicateException = new FileDuplicateException()
        Object.assign(duplicateException, {
          code: 'FILE_DUPLICATE' as const,
          message: 'A file with this name already exists in this session',
          existingFileId: existingSessionFile.id,
          existingFileName: existingSessionFile.original_file_name,
          existingFilePath: existingSessionFile.file_path,
          existingFileSize: existingSessionFile.file_size,
          existingFileUploadedAt: existingSessionFile.uploaded_at,
          fileHash: existingSessionFile.file_hash,
        })

        throw new BadRequestException(duplicateException)
      }
    }
  }

  private async updateTargetEntity(uploadRecord: UploadEntity): Promise<void> {
    try {
      if (uploadRecord.entity_type === UploadEntityType.PROGRAM) {
        await this.updateProgramEntity(uploadRecord)
      } else if (uploadRecord.entity_type === UploadEntityType.SESSION) {
        await this.updateSessionEntity(uploadRecord)
      } else if (uploadRecord.entity_type === UploadEntityType.SESSION_MATERIAL) {
        await this.updateSessionMaterialEntity(uploadRecord)
      } else {
        this.logger.warn(`Unknown entity type: ${uploadRecord.entity_type}`)
      }
      this.logger.log(`Entity update completed successfully`)
    } catch (error) {
      this.logger.error(
        `Failed to update ${uploadRecord.entity_type} entity ${uploadRecord.entity_id}`,
        error,
      )
      throw new BadRequestException(
        `Failed to update ${uploadRecord.entity_type} with file information`,
      )
    }
  }

  private async updateProgramEntity(uploadRecord: UploadEntity): Promise<void> {
    const program = await this.programRepository.findOneBy({
      id: uploadRecord.entity_id,
    })

    if (!program) {
      this.logger.error(`Program not found: ${uploadRecord.entity_id}`)
      throw new NotFoundException(`Program with ID ${uploadRecord.entity_id} not found`)
    }

    const updateData: any = {}

    // Map fields to entity properties
    if (uploadRecord.field === UploadField.COURSE_CARD_PHOTO) {
      updateData.course_card_photo = uploadRecord.file_path
    } else if (uploadRecord.field === UploadField.COURSE_DETAILS_GIF) {
      updateData.course_details_gif = uploadRecord.file_path
    } else {
      this.logger.warn(`Unknown field for program: ${uploadRecord.field}`)
    }

    if (Object.keys(updateData).length > 0) {
      try {
        await this.programRepository.update(uploadRecord.entity_id, updateData)
      } catch (error) {
        this.logger.error(`Failed to update program in database`, error)
        throw error
      }
    }
  }

  private async updateSessionEntity(uploadRecord: UploadEntity): Promise<void> {
    const session = await this.sessionRepository.findOneBy({
      id: uploadRecord.entity_id,
    })

    if (!session) {
      this.logger.error(`Session not found: ${uploadRecord.entity_id}`)
      throw new NotFoundException(`Session with ID ${uploadRecord.entity_id} not found`)
    }

    const updateData: any = {}

    // Map fields to entity properties
    if (uploadRecord.field === UploadField.SESSION_THUMBNAIL) {
      updateData.thumbnail = uploadRecord.file_path
    } else {
      this.logger.warn(`Unknown field for session: ${uploadRecord.field}`)
    }

    if (Object.keys(updateData).length > 0) {
      try {
        await this.sessionRepository.update(uploadRecord.entity_id, updateData)
      } catch (error) {
        this.logger.error(`Failed to update session in database`, error)
        throw error
      }
    }
  }

  private async updateSessionMaterialEntity(uploadRecord: UploadEntity): Promise<void> {
    // uploadRecord.entity_id is a session ID (not session material ID)
    const sessionId = uploadRecord.entity_id

    // Validate session exists (should be already validated, but double-check)

    const session = await this.sessionRepository.findOneBy({ id: sessionId })
    if (!session) {
      this.logger.error(`Session not found: ${sessionId}`)
      throw new NotFoundException(`Session with ID ${sessionId} not found`)
    }

    if (uploadRecord.field === UploadField.SESSION_MATERIALS) {
      // Use the service method to add file to session
      const fileName = uploadRecord.original_file_name || 'Uploaded File'

      try {
        const sessionMaterial = await this.sessionMaterialService.addFileToSession(
          sessionId,
          fileName,
          uploadRecord.file_path,
        )

        this.logger.log(
          `Successfully updated session material ${sessionMaterial.id} with file: ${uploadRecord.file_path}`,
        )
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        this.logger.error(`Failed to add file to session ${sessionId}: ${errorMessage}`, error)
        throw error
      }
    } else {
      this.logger.warn(`Unknown field for session material: ${uploadRecord.field}`)
    }
  }

  /**
   * Clean up orphaned uploads for a deleted entity
   * This should be called when an entity (program/session) is deleted
   */
  async cleanupUploadsForDeletedEntity(
    entityType: UploadEntityType,
    entityId: string,
  ): Promise<{ deletedUploads: number; deletedFiles: number }> {
    this.logger.log(`Cleaning up uploads for deleted ${entityType} entity: ${entityId}`)

    // Find all uploads (both pending and validated) for this entity
    const orphanedUploads = await this.uploadRepository.find({
      where: {
        entity_type: entityType,
        entity_id: entityId,
      },
    })

    if (orphanedUploads.length === 0) {
      this.logger.log(`No uploads found for deleted ${entityType} entity: ${entityId}`)
      return { deletedUploads: 0, deletedFiles: 0 }
    }

    this.logger.log(
      `Found ${orphanedUploads.length} orphaned uploads for deleted ${entityType} entity: ${entityId}`,
    )

    let deletedFiles = 0
    const uploadIdsToDelete: string[] = []

    // Process each orphaned upload
    for (const upload of orphanedUploads) {
      uploadIdsToDelete.push(upload.id)

      // Only try to delete files that were actually uploaded to storage
      if (upload.status === UploadStatus.VALIDATED || upload.status === UploadStatus.PENDING) {
        try {
          // Determine storage location based on upload service type
          const uploadService = this.getServiceByFileType(
            upload.original_file_name,
            upload.file_type,
          )
          const config = uploadService.getValidationConfig()

          const fileDeleted = await this.storageService.deleteFile(
            upload.file_path,
            config.storageLocation,
          )

          if (fileDeleted) {
            deletedFiles++
            this.logger.log(`Deleted orphaned file: ${upload.file_path}`)
          }
        } catch (error) {
          this.logger.error(`Failed to delete orphaned file: ${upload.file_path}`, error)
        }
      }
    }

    // Delete all upload records
    const deleteResult = await this.uploadRepository.delete({
      entity_type: entityType,
      entity_id: entityId,
    })

    const deletedUploads = deleteResult.affected || 0

    this.logger.log(
      `Cleanup completed: ${deletedUploads} upload records, ${deletedFiles} files deleted`,
    )

    return { deletedUploads, deletedFiles }
  }

  async uploadFile(
    file: Express.Multer.File,
    uploadDto: {
      entityType: UploadEntityType
      entityId: string
      field: UploadField
    },
  ): Promise<PresignedUrlResponseDto> {
    if (!file) {
      throw new BadRequestException('No file provided')
    }

    // For direct file upload, we bypass the presigned URL and upload directly
    const uploadId = uuidv7()
    const uploadService = this.getServiceByFileType(file.originalname, file.mimetype)

    if (!uploadService) {
      throw new BadRequestException('Unsupported file type')
    }

    // Generate file path
    const config = uploadService.getValidationConfig()
    const timestamp = Date.now()
    const fileExtension = file.originalname.split('.').pop()?.toLowerCase() || ''
    const uniqueFileName = `${uploadId}_${timestamp}.${fileExtension}`
    const filePath = `${config.storageLocation}/${uniqueFileName}`

    // Create upload record
    const uploadRecord = this.uploadRepository.create({
      id: uploadId,
      file_name: uniqueFileName,
      original_file_name: file.originalname,
      file_path: filePath,
      file_type: file.mimetype,
      file_size: file.size,
      entity_type: uploadDto.entityType,
      entity_id: uploadDto.entityId,
      field: uploadDto.field,
      status: UploadStatus.PENDING,
      uploaded_at: new Date(),
      extension: fileExtension,
    })

    await this.uploadRepository.save(uploadRecord)

    // Validate file using the buffer
    const validationResult = await this.validateFileBuffer(file.buffer, file.originalname)

    if (!validationResult.isValid) {
      await this.uploadRepository.update(uploadId, {
        status: UploadStatus.REJECTED,
        rejection_reason: validationResult.reason,
      })
      throw new BadRequestException(`File validation failed: ${validationResult.reason}`)
    }

    // Check for duplicates using hash
    if (validationResult.hash) {
      const isDuplicate = await this.checkForDuplicate(validationResult.hash, uploadId)
      if (isDuplicate) {
        this.logger.log(`File is duplicate, reusing existing file: ${uploadId}`)

        // Get the original duplicate file
        const originalFile = await this.uploadRepository.findOne({
          where: {
            file_hash: validationResult.hash,
            status: UploadStatus.VALIDATED,
          },
        })

        if (originalFile) {
          // Mark current upload as validated using original file data
          await this.uploadRepository.update(uploadId, {
            status: UploadStatus.VALIDATED,
            file_size: originalFile.file_size,
            file_hash: validationResult.hash,
            category: originalFile.category,
            validated_at: new Date(),
            file_path: originalFile.file_path,
          })

          this.logger.log(`Duplicate file handled successfully: ${uploadId}`)

          // DO NOT update target entity here - only during confirmation
          return {
            uploadId,
            presignedUrl: '', // Not needed for direct upload
            filePath: originalFile.file_path,
            expiresIn: 0, // Not applicable for direct upload
          }
        }
      }
    }

    // Update with validation results
    await this.uploadRepository.update(uploadId, {
      status: UploadStatus.VALIDATED,
      file_size: validationResult.fileSize || file.size,
      file_hash: validationResult.hash || '',
      category: validationResult.category,
      extension: fileExtension,
      validated_at: new Date(),
    })

    // DO NOT update target entity here - only during confirmation
    // The entity will be updated when confirmUpload is called

    this.logger.log(`Direct upload validated successfully: ${uploadId}`)

    return {
      uploadId,
      presignedUrl: '',
      filePath,
      expiresIn: 0,
    }
  }

  private async validateFileBuffer(
    buffer: Buffer,
    fileName: string,
  ): Promise<{
    isValid: boolean
    fileSize?: number
    category?: FileCategory
    reason?: string
    hash?: string
  }> {
    const uploadService = this.getServiceByFileType(fileName, 'application/octet-stream')

    if (!uploadService) {
      return {
        isValid: false,
        reason: 'Unsupported file type',
      }
    }

    // Generate hash
    const hash = this.generateFileHash(buffer)
    const fileSize = buffer.length
    const config = uploadService.getValidationConfig()

    // Check file size
    if (fileSize > config.maxSizeBytes) {
      return {
        isValid: false,
        fileSize,
        reason: `File size ${fileSize} bytes exceeds limit of ${config.maxSizeBytes} bytes`,
      }
    }

    return {
      isValid: true,
      fileSize,
      category: config.category,
      hash,
    }
  }

  private generateFileHash(buffer: Buffer): string {
    return createHash('sha256').update(buffer).digest('hex')
  }

  async getUploadStatus(uploadId: string) {
    const uploadRecord = await this.uploadRepository.findOne({
      where: { id: uploadId },
    })
    if (!uploadRecord) {
      throw new NotFoundException('Upload record not found')
    }

    return {
      uploadId: uploadRecord.id,
      status: uploadRecord.status,
      originalFileName: uploadRecord.original_file_name,
      filePath: uploadRecord.file_path,
      fileSize: uploadRecord.file_size || 0,
      category: uploadRecord.category,
      uploadedAt: uploadRecord.uploaded_at,
    }
  }

  async checkBulkDuplicates(fileHashes: string[]): Promise<{
    duplicates: Array<{
      hash: string
      existingFile: UploadEntity
    }>
    newFiles: string[]
  }> {
    this.logger.log(`Checking ${fileHashes.length} files for duplicates`)

    const existingFiles = await this.uploadRepository.findDuplicatesByHashes(fileHashes)
    const existingHashes = new Set(existingFiles.map(file => file.file_hash))

    const duplicates = existingFiles.map(file => ({
      hash: file.file_hash,
      existingFile: file,
    }))

    const newFiles = fileHashes.filter(hash => !existingHashes.has(hash))

    this.logger.log(`Found ${duplicates.length} duplicates, ${newFiles.length} new files`)

    return { duplicates, newFiles }
  }

  async findCrossEntityDuplicates() {
    this.logger.log('Finding cross-entity duplicates')
    return this.uploadRepository.findCrossEntityDuplicates()
  }

  async cleanupOrphanedDuplicates(): Promise<{
    deletedFiles: number
    deletedRecords: number
    savedStorage: number
  }> {
    this.logger.log('Starting orphaned duplicates cleanup')

    const orphanedFiles = await this.uploadRepository.findOrphanedDuplicates()

    if (orphanedFiles.length === 0) {
      this.logger.log('No orphaned duplicates found')
      return { deletedFiles: 0, deletedRecords: 0, savedStorage: 0 }
    }

    let deletedFiles = 0
    let savedStorage = 0
    const recordIdsToDelete: string[] = []

    for (const orphan of orphanedFiles) {
      try {
        const uploadService = this.getServiceByFileType(orphan.original_file_name, orphan.file_type)
        const config = uploadService.getValidationConfig()

        await this.storageService.deleteFile(orphan.file_path, config.storageLocation)

        deletedFiles++
        savedStorage += orphan.file_size || 0
        recordIdsToDelete.push(orphan.id)

        this.logger.log(`Deleted orphaned file: ${orphan.file_path}`)
      } catch (error) {
        this.logger.error(`Failed to delete orphaned file: ${orphan.file_path}`, error)
      }
    }

    const deleteResult = await this.uploadRepository.delete(recordIdsToDelete)
    const deletedRecords = deleteResult.affected || 0

    this.logger.log(
      `Cleanup completed: ${deletedFiles} files, ${deletedRecords} records, ${savedStorage} bytes saved`,
    )

    return { deletedFiles, deletedRecords, savedStorage }
  }

  async getDuplicateStatistics() {
    this.logger.log('Generating duplicate statistics')
    return this.uploadRepository.getDuplicateStatistics()
  }

  async validateFilesSimilarity(
    file1Hash: string,
    file2Hash: string,
  ): Promise<{
    areSimilar: boolean
    similarity: number
    method: string
  }> {
    if (file1Hash === file2Hash) {
      return {
        areSimilar: true,
        similarity: 100,
        method: 'exact_hash_match',
      }
    }

    const hammingDistance = this.calculateHammingDistance(file1Hash, file2Hash)
    const maxDistance = file1Hash.length
    const similarity = ((maxDistance - hammingDistance) / maxDistance) * 100

    const threshold = 95
    const areSimilar = similarity >= threshold

    return {
      areSimilar,
      similarity: Math.round(similarity * 100) / 100,
      method: 'hamming_distance',
    }
  }

  private calculateHammingDistance(hash1: string, hash2: string): number {
    if (hash1.length !== hash2.length) {
      return Math.max(hash1.length, hash2.length)
    }

    let distance = 0
    for (let i = 0; i < hash1.length; i++) {
      if (hash1[i] !== hash2[i]) {
        distance++
      }
    }
    return distance
  }

  async preventDuplicateUpload(
    fileHash: string,
    entityType: UploadEntityType,
    entityId: string,
    field?: UploadField,
  ): Promise<{
    isDuplicate: boolean
    action: 'allow' | 'prevent' | 'reference'
    existingFile?: UploadEntity
    message: string
  }> {
    this.logger.log(`Checking duplicate prevention for hash: ${fileHash.substring(0, 16)}...`)

    const existingFile = await this.uploadRepository.findOne({
      where: {
        file_hash: fileHash,
        status: UploadStatus.VALIDATED,
      },
    })

    if (!existingFile) {
      return {
        isDuplicate: false,
        action: 'allow',
        message: 'File is unique, upload allowed',
      }
    }

    if (
      existingFile.entity_type === entityType &&
      existingFile.entity_id === entityId &&
      existingFile.field === field
    ) {
      return {
        isDuplicate: true,
        action: 'prevent',
        existingFile,
        message: 'Exact duplicate for same entity and field, upload prevented',
      }
    }

    return {
      isDuplicate: true,
      action: 'reference',
      existingFile,
      message: 'File exists for different entity/field, can be referenced',
    }
  }
}

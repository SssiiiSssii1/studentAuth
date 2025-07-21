import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import {
  FileCategory,
  UploadEntityType,
  UploadField,
  UploadStatus,
} from '@common/enums'
import { StorageService } from '@common/services'
import { Injectable, NotFoundException } from '@nestjs/common'
import { ProgramRepository } from '../../programs/repositories/program.repository'
import { SessionMaterialRepository } from '../../session-materials/repositories/session-material.repository'
import { SessionMaterialService } from '../../session-materials/services/session-material.service'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import {
  AttachFileToEntityDto,
  FileLibraryFilterDto,
  FileLibraryItemDto,
} from '../dtos'
import { UploadEntity } from '../entities/upload.entity'
import { UploadRepository } from '../repositories/upload.repository'

@Injectable()
export class FileLibraryService extends AbstractService<UploadEntity> {
  constructor(
    private readonly uploadRepository: UploadRepository,
    private readonly storageService: StorageService,
    private readonly programRepository: ProgramRepository,
    private readonly sessionMaterialRepository: SessionMaterialRepository,
    private readonly sessionMaterialService: SessionMaterialService,
    private readonly sessionRepository: SessionRepository,
  ) {
    super(uploadRepository)
  }

  async getLibraryFiles(
    filters: FileLibraryFilterDto,
    pagination: Pagination,
  ): Promise<{
    totalCount: number
    pages: number
    items: FileLibraryItemDto[]
  }> {
    this.logger.log(
      `Getting library files with filters: ${JSON.stringify(filters)}`,
    )

    const whereClause = filters.toWhereClause()
    const result = await this.findAllWithPagination(whereClause, [], pagination)

    // Generate download URLs for each file
    const itemsWithUrls: FileLibraryItemDto[] = await Promise.all(
      result.items.map(async upload => {
        const downloadUrl = await this.storageService.generateSignedUrl(
          upload.file_path,
          this.getCategoryStorageLocation(upload.category),
          60, // 1 hour expiry
        )

        return {
          id: upload.id,
          originalFileName: upload.original_file_name,
          filePath: upload.file_path,
          fileType: upload.file_type,
          fileSize: upload.file_size,
          category: upload.category,
          extension: upload.extension,
          fileHash: upload.file_hash,
          uploadedAt: upload.uploaded_at,
          downloadUrl: downloadUrl || undefined,
        }
      }),
    )

    return {
      totalCount: result.totalCount,
      pages: result.pages,
      items: itemsWithUrls,
    }
  }

  async attachFileToEntity(dto: AttachFileToEntityDto) {
    this.logger.log(`Attaching file ${dto.fileId} to entity ${dto.entityId}`)

    // Find the file in library
    const existingFile = await this.uploadRepository.findOne({
      where: { id: dto.fileId, status: UploadStatus.VALIDATED },
    })

    if (!existingFile) {
      throw new NotFoundException('File not found in library')
    }

    // Check if the entity type from the request is compatible
    // For now, we'll determine the entity type based on context
    const entityType = await this.determineEntityType(dto.entityId, dto.field)

    // Create a new upload record for this attachment
    const newUpload = this.uploadRepository.create({
      file_name: existingFile.file_name,
      original_file_name: existingFile.original_file_name,
      file_path: existingFile.file_path,
      file_type: existingFile.file_type,
      file_size: existingFile.file_size,
      file_hash: existingFile.file_hash,
      status: UploadStatus.VALIDATED,
      entity_type: entityType,
      entity_id: dto.entityId,
      field: dto.field as UploadField,
      category: existingFile.category,
      extension: existingFile.extension,
      uploaded_at: new Date(),
      validated_at: new Date(),
      usage_count: 1,
    })

    await this.uploadRepository.save(newUpload)

    // Increment usage count of original file
    await this.uploadRepository.incrementUsageCount(dto.fileId)

    this.logger.log(`File attached successfully: ${newUpload.id}`)

    // Update the target entity with the file information
    await this.updateTargetEntity(newUpload)

    return {
      success: true,
      uploadId: newUpload.id,
      message: 'File attached successfully',
    }
  }

  async getFileStats() {
    const stats = await this.uploadRepository.getStatsByCategory()

    return stats.map(stat => ({
      category: stat.category,
      count: parseInt(stat.count.toString()),
      totalSize: parseInt(stat.total_size || '0'),
      formattedSize: this.formatFileSize(parseInt(stat.total_size || '0')),
    }))
  }

  async searchSimilarFiles(fileHash: string): Promise<UploadEntity[]> {
    return this.uploadRepository.findDuplicatesByHash(fileHash)
  }

  async getFileById(fileId: string): Promise<FileLibraryItemDto> {
    const upload = await this.uploadRepository.findOne({
      where: { id: fileId, status: UploadStatus.VALIDATED },
    })

    if (!upload) {
      throw new NotFoundException('File not found')
    }

    const downloadUrl = await this.storageService.generateSignedUrl(
      upload.file_path,
      this.getCategoryStorageLocation(upload.category),
      60, // 1 hour expiry
    )

    return {
      id: upload.id,
      originalFileName: upload.original_file_name,
      filePath: upload.file_path,
      fileType: upload.file_type,
      fileSize: upload.file_size,
      category: upload.category,
      extension: upload.extension,
      fileHash: upload.file_hash,
      uploadedAt: upload.uploaded_at,
      downloadUrl: downloadUrl || undefined,
    }
  }

  private async determineEntityType(
    entityId: string,
    field?: UploadField,
  ): Promise<UploadEntityType> {
    if (field) {
      if (
        field === UploadField.COURSE_CARD_PHOTO ||
        field === UploadField.COURSE_DETAILS_GIF
      ) {
        return UploadEntityType.PROGRAM
      } else if (field === UploadField.SESSION_THUMBNAIL) {
        return UploadEntityType.SESSION
      } else if (field === UploadField.SESSION_MATERIALS) {
        return UploadEntityType.SESSION_MATERIAL
      }
    }

    // Check if the entityId exists in programs table first
    const program = await this.programRepository.findOneBy({ id: entityId })
    if (program) {
      return UploadEntityType.PROGRAM
    }

    // Check if the entityId exists in sessions table
    const session = await this.sessionRepository.findOneBy({ id: entityId })
    if (session) {
      return UploadEntityType.SESSION
    }

    // Check if the entityId exists in session materials table
    const sessionMaterial = await this.sessionMaterialRepository.findOneBy({
      id: entityId,
    })
    if (sessionMaterial) {
      return UploadEntityType.SESSION_MATERIAL
    }

    // If entity doesn't exist in any table, throw an error
    throw new NotFoundException(
      `Entity with ID ${entityId} not found in programs, sessions, or session materials`,
    )
  }

  private async updateTargetEntity(upload: UploadEntity): Promise<void> {
    try {
      if (upload.entity_type === UploadEntityType.PROGRAM) {
        await this.updateProgramEntity(upload)
      } else if (upload.entity_type === UploadEntityType.SESSION) {
        await this.updateSessionEntity(upload)
      } else if (upload.entity_type === UploadEntityType.SESSION_MATERIAL) {
        await this.updateSessionMaterialEntity(upload)
      }
    } catch (error) {
      this.logger.error(
        `Failed to update ${upload.entity_type} entity ${upload.entity_id}`,
        error,
      )
      // Don't throw here as this is called during file attachment
      // We want the upload record to be created even if entity update fails
    }
  }

  private async updateProgramEntity(upload: UploadEntity): Promise<void> {
    const program = await this.programRepository.findOneBy({
      id: upload.entity_id,
    })

    if (!program) {
      this.logger.warn(`Program with ID ${upload.entity_id} not found`)
      return
    }

    const updateData: any = {}

    // Map fields to entity properties
    if (upload.field === UploadField.COURSE_CARD_PHOTO) {
      updateData.course_card_photo = upload.file_path
    } else if (upload.field === UploadField.COURSE_DETAILS_GIF) {
      updateData.course_details_gif = upload.file_path
    }

    if (Object.keys(updateData).length > 0) {
      await this.programRepository.update(upload.entity_id, updateData)
      this.logger.log(
        `Updated program ${upload.entity_id} with ${upload.field}: ${upload.file_path}`,
      )
    }
  }

  private async updateSessionEntity(upload: UploadEntity): Promise<void> {
    const session = await this.sessionRepository.findOneBy({
      id: upload.entity_id,
    })

    if (!session) {
      this.logger.warn(`Session with ID ${upload.entity_id} not found`)
      return
    }

    const updateData: any = {}

    // Map fields to entity properties
    if (upload.field === UploadField.SESSION_THUMBNAIL) {
      updateData.thumbnail = upload.file_path
    }

    if (Object.keys(updateData).length > 0) {
      await this.sessionRepository.update(upload.entity_id, updateData)
      this.logger.log(
        `Updated session ${upload.entity_id} with ${upload.field}: ${upload.file_path}`,
      )
    }
  }

  private async updateSessionMaterialEntity(
    upload: UploadEntity,
  ): Promise<void> {
    // For session materials, check if entity_id is a session ID or session material ID
    // First try to find session material by ID
    let sessionMaterial = await this.sessionMaterialRepository.findOneBy({
      id: upload.entity_id,
    })

    if (!sessionMaterial) {
      // If not found, try treating entity_id as a session ID
      const session = await this.sessionRepository.findOneBy({ id: upload.entity_id })
      if (session) {
        // Use the session material service to add file to session
        const fileName = upload.original_file_name || 'Uploaded File'
        sessionMaterial = await this.sessionMaterialService.addFileToSession(
          upload.entity_id,
          fileName,
          upload.file_path,
        )

        this.logger.log(
          `Created/updated session material ${sessionMaterial.id} for session ${upload.entity_id} with file: ${upload.file_path}`,
        )
        return
      }

      this.logger.warn(`No session material or session found with ID ${upload.entity_id}`)
      return
    }

    // Add file to existing session material files array
    const currentFiles = sessionMaterial.files || []
    const newFile = {
      title: upload.original_file_name,
      file_url: upload.file_path
    }
    const updatedFiles = [...currentFiles, newFile]

    await this.sessionMaterialRepository.update(upload.entity_id, {
      files: updatedFiles,
    })

    this.logger.log(
      `Updated session material ${upload.entity_id} with file: ${upload.file_path}`,
    )
  }

  private getCategoryStorageLocation(category: FileCategory): string {
    switch (category) {
      case FileCategory.IMAGE:
        return 'images'
      case FileCategory.DOCUMENT:
        return 'documents'
      case FileCategory.DESIGN_ASSET:
        return 'design-assets'
      default:
        return 'images'
    }
  }

  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes'

    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
}

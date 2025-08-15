import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { In } from 'typeorm'
import { ScheduledProgramEntity } from '@src/modules/scheduled-programs/entities/scheduled-program.entity'
import { ExceptionFactory } from '@common/exceptions'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { Pagination } from '../../../common/dtos/pagination.dto'
import {
  ProgramLevel,
  ProgramStatus,
  UploadEntityType,
  UploadField,
  UploadStatus,
} from '../../../common/enums'
import { StorageService } from '../../../common/services/storage/storage.service'
import { SessionMaterialRepository } from '../../session-materials/repositories/session-material.repository'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import { TagRepository } from '../../tags/repositories/tag.repository'
import { UploadRepository } from '../../uploads/repositories/upload.repository'
import { UnifiedUploadService } from '../../uploads/services/unified-upload.service'
import {
  CreateProgramDto,
  ProgramDetailDto,
  ProgramFilterDto,
  ProgramPaginatedResponseDto,
  ProgramSummaryDto,
  SessionSummaryDto,
  UpdateProgramDetailsDto,
  UpdateProgramDto,
} from '../dtos'
import { ProgramEntity } from '../entities/program.entity'
import { ProgramRepository } from '../repositories/program.repository'

@Injectable()
export class ProgramService extends AbstractService<ProgramEntity> {
  protected readonly logger = new Logger(ProgramService.name)

  constructor(
    private readonly programRepository: ProgramRepository,
    private readonly tagRepository: TagRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly sessionMaterialRepository: SessionMaterialRepository,
    private readonly uploadRepository: UploadRepository,
    private readonly unifiedUploadService: UnifiedUploadService,
    private readonly storageService: StorageService,
  ) {
    super(programRepository)
  }

  // Override findOneBy to always include tags and sessions with session materials
  async findOneBy(where: any): Promise<ProgramEntity> {
    const program = await this.programRepository.findOne({
      where,
      relations: ['tags', 'sessions', 'sessions.session_material'],
      order: {
        sessions: {
          session_number: 'ASC', // Order sessions by their sequence number
        },
      },
    })

    if (!program) {
      throw this.createNotFoundException(where.id || 'unknown')
    }

    return program
  }

  async createProgram(createDto: CreateProgramDto): Promise<ProgramEntity> {
    await this.validateUniqueTitle(createDto.title)

    const program = this.programRepository.create({
      ...createDto,
      status: ProgramStatus.INCOMPLETE,
    })

    const savedProgram = await this.programRepository.save(program)

    // Check if program is now complete
    await this.updateProgramStatus(savedProgram.id)

    return await this.findOneBy({ id: savedProgram.id })
  }

  async updateProgram(id: string, updateDto: UpdateProgramDto): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })
    const { tag_ids, ...updateData } = updateDto

    // Validate that required fields are not being removed if program is complete
    if (program.status === ProgramStatus.COMPLETE) {
      this.validateRequiredFieldsNotRemoved(updateData)
    }

    if (updateData.title && updateData.title !== program.title) {
      await this.validateUniqueTitle(updateData.title)
    }

    // Convert software to lowercase
    if (updateData.software) {
      updateData.software = updateData.software.toLowerCase()
    }

    Object.assign(program, updateData)

    if (tag_ids !== undefined) {
      if (tag_ids.length === 0) {
        program.tags = []
      } else {
        const tags = await this.validateAndGetTags(tag_ids)
        program.tags = tags
      }
    }

    const savedProgram = await this.programRepository.save(program)

    // Check if program status should be updated
    await this.updateProgramStatus(savedProgram.id)

    return await this.findOneBy({ id: savedProgram.id })
  }

  async updateProgramDetails(
    id: string,
    updateDto: UpdateProgramDetailsDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })
    const { tag_ids, ...updateData } = updateDto

    if (program.status === ProgramStatus.COMPLETE) {
      this.validateRequiredFieldsNotRemoved(updateDto)
    }

    // Convert software to lowercase
    if (updateData.software) {
      updateData.software = updateData.software.toLowerCase()
    }

    Object.assign(program, updateData)

    // Handle tags if provided
    if (tag_ids !== undefined) {
      if (tag_ids.length === 0) {
        program.tags = []
      } else {
        const tags = await this.validateAndGetTags(tag_ids)
        program.tags = tags
      }
    }

    const savedProgram = await this.programRepository.save(program)

    await this.updateProgramStatus(savedProgram.id)

    return await this.findOneBy({ id: savedProgram.id })
  }

  async finalizeProgram(id: string): Promise<ProgramEntity> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['tags'],
    })

    if (!program) {
      throw new NotFoundException(`Program with ID ${id} not found`)
    }

    if (program.status === ProgramStatus.COMPLETE) {
      throw new BadRequestException('Program is already finalized')
    }

    // Validate all required fields are present
    await this.validateProgramCompleteness(id)

    program.status = ProgramStatus.COMPLETE
    return await this.programRepository.save(program)
  }

  private async updateProgramStatus(programId: string): Promise<void> {
    try {
      const isComplete = await this.checkProgramCompleteness(programId)
      const program = await this.findOneBy({ id: programId })

      if (!isComplete && program.status === ProgramStatus.COMPLETE) {
        program.status = ProgramStatus.INCOMPLETE
        await this.programRepository.save(program)
      }
    } catch (error: any) {
      this.logger.warn(`Failed to update program status for ${programId}: ${error.message}`)
    }
  }

  private async checkProgramCompleteness(programId: string): Promise<boolean> {
    const program = await this.programRepository.findOne({
      where: { id: programId },
      relations: ['tags'],
    })

    if (!program) return false

    const requiredFields = [
      program.title,
      program.description,
      program.what_course_about,
      program.software,
      program.level,
      program.price,
    ]

    const hasAllRequiredFields = requiredFields.every(
      field => field !== null && field !== undefined && field !== '',
    )

    if (!hasAllRequiredFields) return false

    const sessions = await this.sessionRepository.find({
      where: { program: { id: programId } },
      relations: ['session_material'],
    })

    if (sessions.length === 0) return false

    const hasAtLeastOneMaterial = sessions.some(session => !!session.session_material)

    return hasAtLeastOneMaterial
  }

  private validateRequiredFieldsNotRemoved(updateData: any): void {
    const errors: string[] = []

    if (updateData.title === '' || updateData.title === null) {
      errors.push('Title cannot be removed from a completed program')
    }
    if (updateData.description === '' || updateData.description === null) {
      errors.push('Description cannot be removed from a completed program')
    }
    if (updateData.what_course_about === '' || updateData.what_course_about === null) {
      errors.push('Course about field cannot be removed from a completed program')
    }
    if (updateData.software === '' || updateData.software === null) {
      errors.push('Software cannot be removed from a completed program')
    }
    if (updateData.level === null) {
      errors.push('Level cannot be removed from a completed program')
    }
    if (updateData.price === null || updateData.price < 0) {
      errors.push('Price cannot be removed from a completed program')
    }

    if (errors.length > 0) {
      throw new BadRequestException(`Cannot modify required fields: ${errors.join(', ')}`)
    }
  }

  private async validateProgramCompleteness(programId: string): Promise<void> {
    const isComplete = await this.checkProgramCompleteness(programId)

    if (!isComplete) {
      const program = await this.programRepository.findOne({
        where: { id: programId },
        relations: ['tags'],
      })

      if (!program) {
        throw new NotFoundException(`Program with ID ${programId} not found`)
      }

      const errors: string[] = []

      if (!program.title) errors.push('Title is required')
      if (!program.description) errors.push('Description is required')
      if (!program.what_course_about) errors.push('Course about field is required')
      if (!program.software) errors.push('Software is required')
      if (!program.level) errors.push('Level is required')
      if (!program.price) errors.push('Price is required')

      const sessions = await this.sessionRepository.find({
        where: { program: { id: programId } },
        relations: ['session_material'],
      })

      if (sessions.length === 0) {
        errors.push('Program must have at least one session')
      } else {
        const hasAtLeastOneMaterial = sessions.some(session => !!session.session_material)

        if (!hasAtLeastOneMaterial) {
          errors.push('At least one session must have materials associated with it')
        }
      }

      if (errors.length > 0) {
        throw new BadRequestException(`Program is incomplete: ${errors.join(', ')}`)
      }
    }
  }

  async findFilteredPrograms(
    filter: ProgramFilterDto,
    pagination: Pagination,
  ): Promise<ProgramPaginatedResponseDto> {
    const whereClause = filter.toWhereClause()
    const relations: string[] = ['sessions'] // Add sessions relation to avoid N+1

    const result = await this.findAllWithPagination(whereClause, relations, pagination)

    const items: ProgramSummaryDto[] = result.items.map(program => ({
      id: program.id,
      created_at: program.created_at,
      title: program.title,
      price: program.price?.toString() || '0',
      status: program.status,
      total_sessions: program.sessions?.length || 0, // Use loaded relation instead of separate query
    }))

    return {
      totalCount: result.totalCount,
      pages: result.pages,
      items,
    }
  }

  async findProgramWithSessions(id: string): Promise<ProgramDetailDto> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['tags', 'sessions', 'sessions.session_material'],
      order: {
        sessions: {
          session_number: 'ASC',
        },
      },
    })

    if (!program) {
      throw this.createNotFoundException(id)
    }

    return await this.transformToProgramDetailDto(program)
  }

  private async transformToProgramDetailDto(program: ProgramEntity): Promise<ProgramDetailDto> {
    // Transform sessions to include material counts
    const transformedSessions: SessionSummaryDto[] = (program.sessions || []).map(session => ({
      id: session.id,
      created_at: session.created_at,
      session_number: session.session_number,
      title: session.title,
      total_materials: session.session_material?.files?.length || 0,
    }))

    // Get signed URLs for program images using helper method
    const [course_card_photo_url, course_details_gif_url] = await Promise.all([
      this.getSignedUrlForField(program.course_card_photo, 'images'),
      this.getSignedUrlForField(program.course_details_gif, 'images'),
    ])

    return {
      id: program.id,
      created_at: program.created_at,
      updated_at: program.updated_at,
      deleted_at: program.deleted_at || null,
      title: program.title,
      description: program.description,
      what_course_about: program.what_course_about,
      software: program.software,
      level: program.level,
      course_card_photo: course_card_photo_url!,
      course_details_gif: course_details_gif_url!,
      preview_video: program.preview_video,
      price: program.price?.toString() || '0',
      status: program.status,
      tags: program.tags.map(tag => ({
        id: tag.id,
        name: tag.name,
      })),
      sessions: transformedSessions,
    }
  }

  private async getSignedUrlForField(
    filePath: string | null,
    location: string,
  ): Promise<string | null> {
    if (!filePath) return null
    return this.storageService.generateSignedUrl(filePath, location, 5760) // 4 days
  }

  async findProgramsByLevel(level: ProgramLevel): Promise<ProgramEntity[]> {
    return await this.programRepository.find({
      where: { level },
      relations: ['tags', 'sessions'],
      order: {
        created_at: 'DESC',
        sessions: {
          session_number: 'ASC',
        },
      },
    })
  }

  private async validateUniqueTitle(title: string): Promise<void> {
    const existingProgram = await this.programRepository.findOne({
      where: { title },
    })

    if (existingProgram) {
      throw new ConflictException(`Program with title "${title}" already exists`)
    }
  }

  private async validateAndGetTags(tagIds: string[]): Promise<any[]> {
    const tags = await this.tagRepository.find({
      where: { id: In(tagIds) },
    })

    const foundTagIds = tags.map(tag => tag.id)
    const missingTagIds = tagIds.filter(id => !foundTagIds.includes(id))

    if (missingTagIds.length > 0) {
      throw new BadRequestException(`Tags not found: ${missingTagIds.join(', ')}`)
    }

    return tags
  }

  private createNotFoundException(id: string): Error {
    return new NotFoundException(`Program with ID "${id}" not found`)
  }

  // Video Streaming Methods (Placeholder)

  async initiateVideoStreaming(
    programId: string,
    streamingDto: any, // Using any for now since we need the import
  ): Promise<any> {
    // Validate program exists
    await this.findOneBy({ id: programId })

    // TODO: Replace with actual streaming provider integration
    // For now, return placeholder data

    const streamingSessionId = crypto.randomUUID()

    return {
      upload_endpoint: 'https://streaming-provider.placeholder.com/upload',
      streaming_session_id: streamingSessionId,
      upload_headers: {
        Authorization: 'Bearer placeholder-token',
        'Content-Type': streamingDto.content_type,
      },
    }
  }

  async confirmVideoStreaming(
    programId: string,
    // confirmDto: any, // Using any for now since we need the import
  ): Promise<{ success: boolean; message: string }> {
    // Validate program exists
    await this.findOneBy({ id: programId })

    // TODO: Validate streaming session and update program with streaming URL
    // For now, just update the preview_video field

    // await this.updateProgram(programId, {
    //   preview_video: confirmDto.streaming_url,
    // })

    return {
      success: true,
      message: 'Video streaming confirmed and program updated successfully',
    }
  }

  // File Upload Helper Methods

  async getProgramFileInfo(
    programId: string,
    field: UploadField,
  ): Promise<{
    hash?: string
    status?: UploadStatus
    filePath?: string
    uploadedAt?: Date
  } | null> {
    const upload = await this.uploadRepository.findOne({
      where: {
        entity_id: programId,
        field: field,
        status: UploadStatus.VALIDATED,
      },
      order: { uploaded_at: 'DESC' }, // Get the latest upload
    })

    if (!upload) {
      return null
    }

    return {
      hash: upload.file_hash,
      status: upload.status,
      filePath: upload.file_path,
      uploadedAt: upload.uploaded_at,
    }
  }

  async getCourseCardPhotoInfo(programId: string) {
    return this.getProgramFileInfo(programId, UploadField.COURSE_CARD_PHOTO)
  }

  async getCourseDetailsGifInfo(programId: string) {
    return this.getProgramFileInfo(programId, UploadField.COURSE_DETAILS_GIF)
  }

  async getAllProgramFileInfo(programId: string): Promise<{
    courseCardPhoto?: any
    courseDetailsGif?: any
  }> {
    // Check if program exists first
    const program = await this.findOneBy({ id: programId })
    if (!program) {
      throw new NotFoundException(`Program with ID "${programId}" not found`)
    }

    const [courseCardPhoto, courseDetailsGif] = await Promise.all([
      this.getCourseCardPhotoInfo(programId),
      this.getCourseDetailsGifInfo(programId),
    ])

    return {
      courseCardPhoto,
      courseDetailsGif,
    }
  }

  override async softDeleteBy(where: any): Promise<any> {
    const programs = await this.programRepository.find({ where })
    if (programs.length === 0) {
      return { affected: 0 }
    }

    let totalAffected = 0
    for (const program of programs) {
      const associatedCount = await this.programRepository.manager.count(ScheduledProgramEntity, {
        where: { program: { id: program.id } },
      })
      if (associatedCount > 0) {
        throw ExceptionFactory.dependency(
          'scheduled_program_association_exists',
          `Cannot delete program ${program.id} because it has ${associatedCount} scheduled program(s).`,
        )
      }

      this.logger.log(`Cleaning up uploads for program ${program.id} before deletion`)

      await this.unifiedUploadService.cleanupUploadsForDeletedEntity(
        UploadEntityType.PROGRAM,
        program.id,
      )

      const result = await super.softDeleteBy({ id: program.id })
      totalAffected += result.affected || 0
    }

    return { affected: totalAffected }
  }

  async deleteFileField(
    programId: string,
    field: 'course_card_photo' | 'course_details_gif',
  ): Promise<{ success: boolean; message: string }> {
    const program = await this.findOneBy({ id: programId })

    if (!program) {
      throw new NotFoundException(`Program with ID ${programId} not found`)
    }

    const currentFileUrl = program[field]
    if (!currentFileUrl) {
      return {
        success: true,
        message: `No ${field} to delete`,
      }
    }

    // Clear the field in the program entity
    const updateData: any = {}
    updateData[field] = null
    await this.programRepository.update(programId, updateData)

    // Find and delete the associated upload record
    try {
      const uploadRecord = await this.uploadRepository.findOne({
        where: {
          entity_type: UploadEntityType.PROGRAM,
          entity_id: programId,
          field:
            field === 'course_card_photo'
              ? UploadField.COURSE_CARD_PHOTO
              : UploadField.COURSE_DETAILS_GIF,
        },
      })

      if (uploadRecord) {
        // Delete from storage
        await this.storageService.deleteFile(currentFileUrl, 'images')

        // Delete upload record (this will trigger cache invalidation)
        await this.uploadRepository.delete(uploadRecord.id)

        this.logger.log(`Deleted ${field} for program ${programId}: ${currentFileUrl}`)
      }
    } catch (error) {
      this.logger.error(`Failed to delete ${field} file from storage or upload record`, error)
      // Don't throw - the field is already cleared from the entity
    }

    return {
      success: true,
      message: `${field} deleted successfully`,
    }
  }
}

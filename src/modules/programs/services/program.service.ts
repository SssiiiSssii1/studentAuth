import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { ProgramLevel, ProgramStatus } from '@common/enums'
import { StorageService } from '@common/services'
import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import { FindManyOptions, In, Like } from 'typeorm'
import { SessionMaterialRepository } from '../../session-materials/repositories/session-material.repository'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import { TagRepository } from '../../tags/repositories/tag.repository'
import {
  CreateProgramDto,
  CreateProgramSessionMaterialsDto,
  CreateProgramSessionsDto,
  FinalizeProgramDto,
  ProgramFilterDto,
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
    private readonly storageService: StorageService,
  ) {
    super(programRepository)
  }

  async createProgram(createDto: CreateProgramDto): Promise<ProgramEntity> {
    const { tag_ids, ...programData } = createDto

    await this.validateUniqueTitle(programData.title)

    const program = this.programRepository.create({
      ...programData,
      status: ProgramStatus.INCOMPLETE,
    })

    if (tag_ids?.length) {
      const tags = await this.validateAndGetTags(tag_ids)
      program.tags = tags
    }

    const savedProgram = await this.programRepository.save(program)

    // Check if program is now complete
    await this.updateProgramStatus(savedProgram.id)

    return await this.findOneBy({ id: savedProgram.id })
  }

  async updateProgram(
    id: string,
    updateDto: UpdateProgramDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })
    const { tag_ids, ...updateData } = updateDto

    // Validate that required fields are not being removed if program is complete
    if (program.status === ProgramStatus.COMPLETE) {
      this.validateRequiredFieldsNotRemoved(program, updateData)
    }

    if (updateData.title && updateData.title !== program.title) {
      await this.validateUniqueTitle(updateData.title)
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

  // Multi-step creation methods (simplified)

  async updateProgramDetails(
    id: string,
    updateDto: UpdateProgramDetailsDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })

    // Validate that required fields are not being removed if program is complete
    if (program.status === ProgramStatus.COMPLETE) {
      this.validateRequiredFieldsNotRemoved(program, updateDto)
    }

    Object.assign(program, updateDto)
    const savedProgram = await this.programRepository.save(program)

    // Check if program status should be updated
    await this.updateProgramStatus(savedProgram.id)

    return await this.findOneBy({ id: savedProgram.id })
  }

  async createProgramSessions(
    id: string,
    createDto: CreateProgramSessionsDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })

    // Validate that sessions are not being removed if program is complete
    if (
      program.status === ProgramStatus.COMPLETE &&
      (!createDto.sessions || createDto.sessions.length === 0)
    ) {
      throw new BadRequestException(
        'Cannot remove all sessions from a completed program',
      )
    }

    // Delete existing sessions first
    await this.sessionRepository.delete({ program_id: id })

    // Create new sessions
    if (createDto.sessions && createDto.sessions.length > 0) {
      const sessions = createDto.sessions.map(sessionData =>
        this.sessionRepository.create({
          ...sessionData,
          program_id: id,
        }),
      )

      await this.sessionRepository.save(sessions)
    }

    // Check if program status should be updated
    await this.updateProgramStatus(id)

    return await this.findOneBy({ id })
  }

  async reorderProgramSessions(
    id: string,
    sessionReorderData: { sessionId: string; newOrder: number }[],
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })

    // Get all sessions for this program
    const sessions = await this.sessionRepository.find({
      where: { program_id: id },
      order: { session_number: 'ASC' },
    })

    // Create a map of session ID to new order
    const orderMap = new Map(
      sessionReorderData.map(item => [item.sessionId, item.newOrder]),
    )

    // Update session numbers based on the new order
    for (const session of sessions) {
      const newOrder = orderMap.get(session.id)
      if (newOrder !== undefined) {
        session.session_number = newOrder
      }
    }

    await this.sessionRepository.save(sessions)

    return await this.findOneBy({ id })
  }

  async createProgramSessionMaterials(
    id: string,
    createDto: CreateProgramSessionMaterialsDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })

    // Get all sessions for this program
    const sessions = await this.sessionRepository.find({
      where: { program_id: id },
    })

    const sessionMap = new Map(sessions.map(s => [s.session_number, s.id]))

    // Delete existing session materials
    const sessionIds = sessions.map(s => s.id)
    if (sessionIds.length > 0) {
      await this.sessionMaterialRepository.delete({
        session_id: In(sessionIds),
      })
    }

    // Create new session materials
    if (createDto.materials && createDto.materials.length > 0) {
      const materials = createDto.materials.map(materialData => {
        const sessionId = sessionMap.get(materialData.session_number)
        if (!sessionId) {
          throw new BadRequestException(
            `Session ${materialData.session_number} not found`,
          )
        }

        return this.sessionMaterialRepository.create({
          ...materialData,
          session_id: sessionId,
        })
      })

      await this.sessionMaterialRepository.save(materials)
    }

    return await this.findOneBy({ id })
  }

  async finalizeProgram(
    id: string,
    finalizeDto: FinalizeProgramDto,
  ): Promise<ProgramEntity> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['tags'],
    })

    if (!program) {
      throw new BadRequestException(`Program with ID ${id} not found`)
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

      if (isComplete && program.status === ProgramStatus.INCOMPLETE) {
        program.status = ProgramStatus.COMPLETE
        await this.programRepository.save(program)
      } else if (!isComplete && program.status === ProgramStatus.COMPLETE) {
        program.status = ProgramStatus.INCOMPLETE
        await this.programRepository.save(program)
      }
    } catch (error: any) {
      // Don't throw error for auto-status updates
      this.logger.warn(
        `Failed to update program status for ${programId}: ${error.message}`,
      )
    }
  }

  private async checkProgramCompleteness(programId: string): Promise<boolean> {
    const program = await this.programRepository.findOne({
      where: { id: programId },
      relations: ['tags'],
    })

    if (!program) return false

    // Check required fields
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

    // Check if program has at least one session
    const sessionCount = await this.sessionRepository.count({
      where: { program_id: programId },
    })

    return sessionCount > 0
  }

  private validateRequiredFieldsNotRemoved(
    program: ProgramEntity,
    updateData: any,
  ): void {
    const errors: string[] = []

    // Check if any required field is being set to null/empty
    if (updateData.title === '' || updateData.title === null) {
      errors.push('Title cannot be removed from a completed program')
    }
    if (updateData.description === '' || updateData.description === null) {
      errors.push('Description cannot be removed from a completed program')
    }
    if (
      updateData.what_course_about === '' ||
      updateData.what_course_about === null
    ) {
      errors.push(
        'Course about field cannot be removed from a completed program',
      )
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
      throw new BadRequestException(
        `Cannot modify required fields: ${errors.join(', ')}`,
      )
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
        throw new BadRequestException(`Program with ID ${programId} not found`)
      }

      const errors: string[] = []

      // Check required fields
      if (!program.title) errors.push('Title is required')
      if (!program.description) errors.push('Description is required')
      if (!program.what_course_about)
        errors.push('Course about field is required')
      if (!program.software) errors.push('Software is required')
      if (!program.level) errors.push('Level is required')
      if (!program.price) errors.push('Price is required')

      // Check if program has at least one session
      const sessionCount = await this.sessionRepository.count({
        where: { program_id: programId },
      })

      if (sessionCount === 0) {
        errors.push('Program must have at least one session')
      }

      throw new BadRequestException(
        `Program is incomplete: ${errors.join(', ')}`,
      )
    }
  }

  async findFilteredPrograms(
    filter: ProgramFilterDto,
    pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: ProgramEntity[] }> {
    const whereClause = this.buildWhereClause(filter)
    const relations = ['tags']

    return await this.findAllWithPagination(whereClause, relations, pagination)
  }

  async findProgramWithSessions(id: string): Promise<ProgramEntity> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['tags'],
    })

    if (!program) {
      throw this.createNotFoundException(id)
    }

    return program
  }

  async findProgramsByLevel(level: ProgramLevel): Promise<ProgramEntity[]> {
    return await this.programRepository.find({
      where: { level },
      relations: ['tags'],
      order: { created_at: 'DESC' },
    })
  }

  private buildWhereClause(
    filter: ProgramFilterDto,
  ): FindManyOptions<ProgramEntity>['where'] {
    const baseWhere = filter.toWhereClause()
    const programWhere: any = { ...baseWhere }

    if (filter.title_search) {
      programWhere.title = Like(`%${filter.title_search}%`)
    }

    if (filter.level) {
      programWhere.level = filter.level
    }

    if (filter.tag_ids?.length) {
      programWhere.tags = { id: In(filter.tag_ids) }
    }

    return programWhere
  }

  private async validateUniqueTitle(title: string): Promise<void> {
    const existingProgram = await this.programRepository.findOne({
      where: { title },
    })

    if (existingProgram) {
      throw new Error(`Program with title "${title}" already exists`)
    }
  }

  private async validateAndGetTags(tagIds: string[]): Promise<any[]> {
    const tags = await this.tagRepository.find({
      where: { id: In(tagIds) },
    })

    const foundTagIds = tags.map(tag => tag.id)
    const missingTagIds = tagIds.filter(id => !foundTagIds.includes(id))

    if (missingTagIds.length > 0) {
      throw new Error(`Tags not found: ${missingTagIds.join(', ')}`)
    }

    return tags
  }

  private createNotFoundException(id: string): Error {
    return new Error(`Program with ID "${id}" not found`)
  }

  // Presigned Upload Methods

  async generatePresignedUrl(
    programId: string,
    generateDto: any, // Using any for now since we need the import
  ): Promise<any> {
    // Validate program exists
    await this.findOneBy({ id: programId })

    // Generate unique file path
    const timestamp = Date.now()
    const fileExtension = generateDto.filename.split('.').pop()
    const fileName = `${generateDto.file_type}_${timestamp}.${fileExtension}`
    const filePath = `programs/${generateDto.file_type}/${fileName}`

    // Generate presigned URL using storage service
    const presignedUrl = await this.storageService.generateSignedUrlForUpload(
      filePath,
      'default', // TODO: Use proper storage location constant
      15, // 15 minutes expiration
    )

    // Generate upload session ID for tracking
    const uploadSessionId = crypto.randomUUID()

    // Store upload session info temporarily (in production, use Redis or database)
    // For now, we'll just return the info and handle confirmation separately

    return {
      upload_url: presignedUrl,
      upload_session_id: uploadSessionId,
      file_path: filePath,
      expires_in_minutes: 15,
    }
  }

  async confirmFileUpload(
    programId: string,
    confirmDto: any, // Using any for now since we need the import
  ): Promise<{ success: boolean; message: string }> {
    // Validate program exists
    const program = await this.findOneBy({ id: programId })

    // In production, validate upload_session_id against stored session info
    // For now, just assume the upload was successful and update the program

    // Determine which field to update based on file path
    const updateData: any = {}

    if (confirmDto.file_path.includes('course_card')) {
      updateData.course_card_photo = confirmDto.file_path
    } else if (confirmDto.file_path.includes('course_gif')) {
      updateData.course_details_gif = confirmDto.file_path
    }
    // Add more file type mappings as needed

    if (Object.keys(updateData).length > 0) {
      await this.updateProgram(programId, updateData)
    }

    return {
      success: true,
      message: 'File upload confirmed and program updated successfully',
    }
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
    confirmDto: any, // Using any for now since we need the import
  ): Promise<{ success: boolean; message: string }> {
    // Validate program exists
    await this.findOneBy({ id: programId })

    // TODO: Validate streaming session and update program with streaming URL
    // For now, just update the preview_video field

    await this.updateProgram(programId, {
      preview_video: confirmDto.streaming_url,
    })

    return {
      success: true,
      message: 'Video streaming confirmed and program updated successfully',
    }
  }
}

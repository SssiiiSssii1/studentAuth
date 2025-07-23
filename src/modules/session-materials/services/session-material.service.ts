import { Injectable, Logger, NotFoundException } from '@nestjs/common'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { Pagination } from '../../../common/dtos/pagination.dto'
import { SessionMaterialType } from '../../../common/enums'
import { StorageService } from '../../../common/services/storage/storage.service'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import {
  CreateSessionMaterialDto,
  SessionMaterialFilterDto,
  UpdateSessionMaterialDto,
} from '../dtos'
import { SessionMaterialEntity } from '../entities/session-material.entity'
import { SessionMaterialRepository } from '../repositories/session-material.repository'

@Injectable()
export class SessionMaterialService extends AbstractService<SessionMaterialEntity> {
  protected readonly logger = new Logger(SessionMaterialService.name)

  constructor(
    private readonly sessionMaterialRepository: SessionMaterialRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly storageService: StorageService,
  ) {
    super(sessionMaterialRepository)
  }

  async createSessionMaterial(createDto: CreateSessionMaterialDto): Promise<SessionMaterialEntity> {
    // Fetch the session entity to establish the relationship
    const session = await this.sessionRepository.findOneBy({
      id: createDto.session_id,
    })
    if (!session) {
      throw new NotFoundException(`Session with ID ${createDto.session_id} not found`)
    }

    // Initialize arrays if not provided and set the session relationship
    const { session_id, ...dtoWithoutSessionId } = createDto
    const materialData = {
      ...dtoWithoutSessionId,
      session: session, // Set the actual session entity
      files: createDto.files || [],
      videos: createDto.videos || [],
      links: createDto.links || [],
    }

    this.logger.debug(`Creating session material for session ${session.id} with data:`, {
      sessionId: session.id,
      sessionTitle: session.title,
      filesCount: materialData.files.length,
    })

    const result = await this.create(materialData)
    this.logger.debug(
      `Created session material ${result.id} associated with session ${result.session_id}`,
    )

    return result
  }

  async updateSessionMaterial(
    id: string,
    updateDto: UpdateSessionMaterialDto,
  ): Promise<SessionMaterialEntity> {
    const material = await this.findOneBy({ id })

    Object.assign(material, updateDto)
    return await this.sessionMaterialRepository.save(material)
  }

  async findFilteredSessionMaterials(
    filter: SessionMaterialFilterDto,
    pagination: Pagination,
  ): Promise<{
    totalCount: number
    pages: number
    items: SessionMaterialEntity[]
  }> {
    const whereClause = filter.toWhereClause()
    return await this.findAllWithPagination(whereClause, ['session'], pagination)
  }

  async findMaterialBySession(sessionId: string): Promise<SessionMaterialEntity | null> {
    await this.validateSessionExists(sessionId)
    return await this.sessionMaterialRepository.findOne({
      where: { session: { id: sessionId } },
      relations: ['session'],
    })
  }

  async findMaterialsByType(type: SessionMaterialType): Promise<SessionMaterialEntity[]> {
    const queryBuilder = this.sessionMaterialRepository
      .createQueryBuilder('material')
      .leftJoinAndSelect('material.session', 'session')

    switch (type) {
      case SessionMaterialType.FILE:
        queryBuilder.where('jsonb_array_length(material.files) > 0')
        break
      case SessionMaterialType.VIDEO:
        queryBuilder.where('jsonb_array_length(material.videos) > 0')
        break
      case SessionMaterialType.LINK:
        queryBuilder.where('jsonb_array_length(material.links) > 0')
        break
    }

    return await queryBuilder.getMany()
  }

  async addFileToSession(
    sessionId: string,
    fileTitle: string,
    fileUrl: string,
  ): Promise<SessionMaterialEntity> {
    let sessionMaterial = await this.sessionMaterialRepository.findOne({
      where: { session: { id: sessionId } },
      relations: ['session'],
    })

    if (!sessionMaterial) {
      // Create new session material if none exists
      sessionMaterial = await this.createSessionMaterial({
        session_id: sessionId,
        files: [{ title: fileTitle, file_url: fileUrl }],
        videos: [],
        links: [],
      })
    } else {
      // Check if file already exists in session material
      const currentFiles = sessionMaterial.files || []
      const fileExists = currentFiles.some(file => file.file_url === fileUrl)

      if (fileExists) {
        this.logger.log(`File already exists in session material: ${fileUrl}`)
        return sessionMaterial // Return existing without adding duplicate
      }

      // Add file to existing session material only if it doesn't exist
      sessionMaterial.files = [...currentFiles, { title: fileTitle, file_url: fileUrl }]
      sessionMaterial = await this.sessionMaterialRepository.save(sessionMaterial)
    }

    return sessionMaterial
  }

  async removeFileFromSession(
    sessionId: string,
    programId: string,
    fileTitle: string,
  ): Promise<{ success: boolean; message: string }> {
    // Validate session exists and belongs to the program
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, program_id: programId },
      relations: ['session_material'],
    })

    if (!session) {
      throw new NotFoundException(`Session with ID ${sessionId} not found in program ${programId}`)
    }

    if (!session.session_material) {
      throw new NotFoundException(`No session materials found for session ${sessionId}`)
    }

    const sessionMaterial = session.session_material
    const currentFiles = sessionMaterial.files || []

    // Find the file to remove
    const fileToRemove = currentFiles.find(file => file.title === fileTitle)
    if (!fileToRemove) {
      throw new NotFoundException(`File with title "${fileTitle}" not found in session materials`)
    }

    // Remove the file from storage
    try {
      await this.storageService.deleteFile(fileToRemove.file_url, 'documents')
      this.logger.log(`Deleted file from storage: ${fileToRemove.file_url}`)
    } catch (error) {
      this.logger.error(`Failed to delete file from storage: ${fileToRemove.file_url}`, error)
      // Continue with database cleanup even if storage deletion fails
    }

    // Remove the file from the files array
    const updatedFiles = currentFiles.filter(file => file.title !== fileTitle)

    // Update the session material
    await this.sessionMaterialRepository.update(sessionMaterial.id, {
      files: updatedFiles,
    })

    this.logger.log(`Removed file "${fileTitle}" from session material ${sessionMaterial.id}`)

    return {
      success: true,
      message: `File "${fileTitle}" removed successfully from session materials`,
    }
  }

  private async validateSessionExists(sessionId: string): Promise<void> {
    const session = await this.sessionRepository.findOneBy({ id: sessionId })
    if (!session) {
      throw new NotFoundException(`Session with ID ${sessionId} not found`)
    }
  }
}

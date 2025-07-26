import { Injectable, Logger, NotFoundException } from '@nestjs/common'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { UploadEntityType } from '../../../common/enums'
import { StorageService } from '../../../common/services/storage/storage.service'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import { UploadRepository } from '../../uploads/repositories/upload.repository'
import { CreateSessionMaterialDto, UpdateSessionMaterialDto } from '../dtos'
import { SessionMaterialEntity } from '../entities/session-material.entity'
import { SessionMaterialRepository } from '../repositories/session-material.repository'

@Injectable()
export class SessionMaterialService extends AbstractService<SessionMaterialEntity> {
  protected readonly logger = new Logger(SessionMaterialService.name)

  constructor(
    private readonly sessionMaterialRepository: SessionMaterialRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly storageService: StorageService,
    private readonly uploadRepository: UploadRepository,
  ) {
    super(sessionMaterialRepository)
  }

  async createSessionMaterial(createDto: CreateSessionMaterialDto): Promise<SessionMaterialEntity> {
    const session = await this.sessionRepository.findOneBy({
      id: createDto.session_id,
    })
    if (!session) {
      throw new NotFoundException(`Session with ID ${createDto.session_id} not found`)
    }

    const { session_id, ...dtoWithoutSessionId } = createDto
    const materialData = {
      ...dtoWithoutSessionId,
      session: session,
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

  async updateSessionMaterialBySessionId(
    sessionId: string,
    updateDto: UpdateSessionMaterialDto,
  ): Promise<SessionMaterialEntity> {
    await this.validateSessionExists(sessionId)

    const material = await this.sessionMaterialRepository.findOne({
      where: { session: { id: sessionId } },
      relations: ['session'],
    })

    if (!material) {
      throw new NotFoundException(`No session material found for session with ID ${sessionId}`)
    }

    Object.assign(material, updateDto)
    return await this.sessionMaterialRepository.save(material)
  }

  async findMaterialBySession(sessionId: string): Promise<SessionMaterialEntity | null> {
    await this.validateSessionExists(sessionId)
    return await this.sessionMaterialRepository.findOne({
      where: { session: { id: sessionId } },
      relations: ['session'],
    })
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
      sessionMaterial = await this.createSessionMaterial({
        session_id: sessionId,
        files: [{ title: fileTitle, file_url: fileUrl }],
        videos: [],
        links: [],
      })
    } else {
      const currentFiles = sessionMaterial.files || []
      const fileExists = currentFiles.some(file => file.file_url === fileUrl)

      if (fileExists) {
        this.logger.log(`File already exists in session material: ${fileUrl}`)
        return sessionMaterial
      }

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
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, program: { id: programId } },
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

    const fileToRemove = currentFiles.find(file => file.title === fileTitle)
    if (!fileToRemove) {
      throw new NotFoundException(`File with title "${fileTitle}" not found in session materials`)
    }

    try {
      await this.storageService.deleteFile(fileToRemove.file_url, 'documents')
      this.logger.log(`Deleted file from storage: ${fileToRemove.file_url}`)
    } catch (error) {
      this.logger.error(`Failed to delete file from storage: ${fileToRemove.file_url}`, error)
    }

    try {
      const uploadRecord = await this.uploadRepository.findOne({
        where: {
          entity_type: UploadEntityType.SESSION_MATERIAL,
          entity_id: sessionId,
          file_path: fileToRemove.file_url,
        },
      })

      if (uploadRecord) {
        await this.uploadRepository.delete(uploadRecord.id)
        this.logger.log(`Deleted upload record for file: ${fileToRemove.file_url}`)
      }
    } catch (error) {
      this.logger.error(`Failed to delete upload record for file: ${fileToRemove.file_url}`, error)
    }

    const updatedFiles = currentFiles.filter(file => file.title !== fileTitle)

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

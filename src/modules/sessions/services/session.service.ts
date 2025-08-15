import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common'
import { ProgramEntity } from '@src/modules/programs/entities/program.entity'
import { ProgramService } from '@src/modules/programs/services/program.service'
import { UnifiedUploadService } from '@src/modules/uploads/services/unified-upload.service'
import { Not } from 'typeorm'
import { ScheduledSessionEntity } from '@src/modules/scheduled-sessions/entities/scheduled-session.entity'
import { ExceptionFactory } from '@common/exceptions'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { UploadEntityType, UploadField } from '../../../common/enums'
import { StorageService } from '../../../common/services/storage/storage.service'
import { ProgramRepository } from '../../programs/repositories/program.repository'
import { UploadRepository } from '../../uploads/repositories/upload.repository'
import { CreateSessionDto, UpdateSessionDto } from '../dtos'
import { SessionEntity } from '../entities/session.entity'
import { SessionRepository } from '../repositories/session.repository'

@Injectable()
export class SessionService extends AbstractService<SessionEntity> {
  protected readonly logger = new Logger(SessionService.name)

  constructor(
    private readonly sessionRepository: SessionRepository,
    private readonly programService: ProgramService,
    private readonly unifiedUploadService: UnifiedUploadService,
    private readonly storageService: StorageService,
    private readonly programRepository: ProgramRepository,
    private readonly uploadRepository: UploadRepository,
  ) {
    super(sessionRepository)
  }

  async createSession(createDto: CreateSessionDto): Promise<SessionEntity> {
    const { program_id, ...sessionData } = createDto

    const program = await this.validateProgramExists(program_id)

    // Auto-generate session number
    const nextSessionNumber = await this.getNextSessionNumber(program_id)

    const session = this.sessionRepository.create({
      ...sessionData,
      session_number: nextSessionNumber,
      program,
    })

    return await this.sessionRepository.save(session)
  }

  async updateSession(id: string, updateDto: UpdateSessionDto): Promise<SessionEntity> {
    const session = await this.findOneBy({ id })
    const { ...updateData } = updateDto

    Object.assign(session, updateData)

    return await this.sessionRepository.save(session)
  }

  async findSessionsByProgram(programId: string): Promise<SessionEntity[]> {
    await this.validateProgramExists(programId)

    return await this.sessionRepository.find({
      where: { program: { id: programId } },
      relations: ['session_material'],
      order: { session_number: 'ASC' },
    })
  }

  // Override findOneBy to always include session materials
  async findOneBy(where: any): Promise<SessionEntity> {
    const session = await this.sessionRepository.findOne({
      where,
      relations: ['program', 'session_material'],
    })

    if (!session) {
      throw new NotFoundException(`Session with ID ${where.id || 'unknown'} not found`)
    }

    return session
  }

  async findSessionWithSignedUrls(id: string) {
    const session = await this.sessionRepository.findOne({
      where: { id },
      relations: ['program', 'session_material'],
    })

    if (!session) {
      throw new NotFoundException(`Session with ID ${id} not found`)
    }

    return await this.transformToSessionWithSignedUrls(session)
  }

  private async transformToSessionWithSignedUrls(session: SessionEntity) {
    const [thumbnailUrl, sessionMaterialWithSignedUrls] = await Promise.all([
      this.getSignedUrlForFile(session.thumbnail, 'images'),
      this.transformSessionMaterialWithSignedUrls(session.session_material),
    ])

    return {
      id: session.id,
      created_at: session.created_at,
      updated_at: session.updated_at,
      deleted_at: session.deleted_at,
      session_number: session.session_number,
      title: session.title,
      description: session.description,
      thumbnail: thumbnailUrl,
      session_material: sessionMaterialWithSignedUrls,
      program_id: session.program_id,
    }
  }

  private async transformSessionMaterialWithSignedUrls(sessionMaterial: any) {
    if (!sessionMaterial) return null

    const filesWithSignedUrls = await Promise.all(
      (sessionMaterial.files || []).map(async (file: any) => ({
        title: file.title,
        file_url: (await this.getSignedUrlForFile(file.file_url, 'documents')) || file.file_url,
      })),
    )

    return {
      ...sessionMaterial,
      files: filesWithSignedUrls,
    }
  }

  private async getSignedUrlForFile(
    filePath: string | null,
    location: string,
  ): Promise<string | null> {
    if (!filePath) return null
    return this.storageService.generateSignedUrl(filePath, location, 5760) // 4 days
  }

  async reorderSingleSession(
    programId: string,
    sessionId: string,
    newSessionNumber: number,
  ): Promise<void> {
    await this.validateProgramExists(programId)

    // Get all sessions for the program
    const sessions = await this.sessionRepository.find({
      where: { program: { id: programId } },
      order: { session_number: 'ASC' },
    })

    // Find the session to move
    const sessionToMove = sessions.find(s => s.id === sessionId)
    if (!sessionToMove) {
      throw new NotFoundException(`Session with ID "${sessionId}" not found in program`)
    }

    const oldPosition = sessionToMove.session_number

    // If position hasn't changed, do nothing
    if (oldPosition === newSessionNumber) {
      return
    }

    if (newSessionNumber < oldPosition) {
      for (const session of sessions) {
        if (session.id === sessionId) {
          session.session_number = newSessionNumber
        } else if (
          session.session_number >= newSessionNumber &&
          session.session_number < oldPosition
        ) {
          session.session_number += 1
        }
      }
    } else {
      for (const session of sessions) {
        if (session.id === sessionId) {
          session.session_number = newSessionNumber
        } else if (
          session.session_number > oldPosition &&
          session.session_number <= newSessionNumber
        ) {
          session.session_number -= 1
        }
      }
    }

    await this.sessionRepository.save(sessions)
  }

  override async softDeleteBy(where: any): Promise<any> {
    const sessions = await this.sessionRepository.find({ where })
    if (sessions.length === 0) {
      return { affected: 0 }
    }

    let totalAffected = 0
    const programsNeedingResequence = new Set<string>()
    for (const session of sessions) {
      const associatedCount = await this.sessionRepository.manager.count(ScheduledSessionEntity, {
        where: { session: { id: session.id } },
      })
      if (associatedCount > 0) {
        throw ExceptionFactory.dependency(
          'scheduled_session_association_exists',
          `Cannot delete session ${session.id} because it has ${associatedCount} scheduled session(s).`,
        )
      }

      this.logger.log(`Cleaning up uploads for session ${session.id} before deletion`)

      await this.unifiedUploadService.cleanupUploadsForDeletedEntity(
        UploadEntityType.SESSION,
        session.id,
      )

      await this.unifiedUploadService.cleanupUploadsForDeletedEntity(
        UploadEntityType.SESSION_MATERIAL,
        session.id,
      )

      await this.sessionRepository.softRemove(session)
      totalAffected += 1

      if (session.program_id) {
        programsNeedingResequence.add(session.program_id)
      }
    }

    for (const programId of programsNeedingResequence) {
      try {
        await this.resequenceSessionNumbers(programId)
      } catch (error) {
        this.logger.error(
          `Failed to resequence sessions for program ${programId} after deletion`,
          error,
        )
      }
    }

    return { affected: totalAffected }
  }

  /** Resequence session numbers to 1..N for a program. */
  private async resequenceSessionNumbers(programId: string): Promise<void> {
    const remainingSessions = await this.sessionRepository.find({
      where: { program: { id: programId } },
      order: { session_number: 'ASC' },
    })

    if (remainingSessions.length === 0) {
      return
    }

    let expectedNumber = 1
    let hasChanges = false
    for (const session of remainingSessions) {
      if (session.session_number !== expectedNumber) {
        session.session_number = expectedNumber
        hasChanges = true
      }
      expectedNumber += 1
    }

    if (hasChanges) {
      await this.sessionRepository.save(remainingSessions)
    }
  }

  private async validateProgramExists(programId: string): Promise<ProgramEntity> {
    const program = await this.programService.findOneBy({ id: programId })
    return program
  }

  private async validateSessionNumber(
    programId: string,
    sessionNumber: number,
    excludeSessionId?: string,
  ): Promise<void> {
    const whereClause: any = {
      program: { id: programId },
      session_number: sessionNumber,
    }

    if (excludeSessionId) {
      whereClause.id = Not(excludeSessionId)
    }

    const existingSession = await this.sessionRepository.findOne({
      where: whereClause,
    })

    if (existingSession) {
      throw new ConflictException(`Session number ${sessionNumber} already exists in this program`)
    }
  }

  private async getNextSessionNumber(programId: string): Promise<number> {
    const lastSession = await this.sessionRepository.findOne({
      where: { program: { id: programId } },
      order: { session_number: 'DESC' },
    })

    return lastSession ? lastSession.session_number + 1 : 1
  }

  async createSessionForProgram(
    programId: string,
    createDto: CreateSessionDto,
  ): Promise<SessionEntity> {
    const program = await this.programRepository.findOneBy({ id: programId })
    if (!program) {
      throw new NotFoundException(`Program with ID ${programId} not found`)
    }

    const session = this.sessionRepository.create({
      ...createDto,
      program,
    })

    return await this.sessionRepository.save(session)
  }

  async deleteFileField(
    sessionId: string,
    field: 'thumbnail',
  ): Promise<{ success: boolean; message: string }> {
    const session = await this.findOneBy({ id: sessionId })

    if (!session) {
      throw new NotFoundException(`Session with ID ${sessionId} not found`)
    }

    const currentFileUrl = session[field]
    if (!currentFileUrl) {
      return {
        success: true,
        message: `No ${field} to delete`,
      }
    }

    // Clear the field in the session entity
    const updateData: any = {}
    updateData[field] = null
    await this.sessionRepository.update(sessionId, updateData)

    // Find and delete the associated upload record
    try {
      const uploadRecord = await this.uploadRepository.findOne({
        where: {
          entity_type: UploadEntityType.SESSION,
          entity_id: sessionId,
          field: UploadField.SESSION_THUMBNAIL,
        },
      })

      if (uploadRecord) {
        // Delete from storage
        await this.storageService.deleteFile(currentFileUrl, 'images')

        // Delete upload record (this will trigger cache invalidation)
        await this.uploadRepository.delete(uploadRecord.id)

        this.logger.log(`Deleted ${field} for session ${sessionId}: ${currentFileUrl}`)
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

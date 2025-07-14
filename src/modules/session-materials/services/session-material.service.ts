import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { SessionMaterialType } from '@common/enums'
import { Injectable, Logger } from '@nestjs/common'
import { FindManyOptions, Like } from 'typeorm'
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
  ) {
    super(sessionMaterialRepository)
  }

  async createSessionMaterial(
    createDto: CreateSessionMaterialDto,
  ): Promise<SessionMaterialEntity> {
    await this.validateSessionExists(createDto.session_id)
    this.validateMaterialTypeFields(createDto)
    return await this.create(createDto)
  }

  async updateSessionMaterial(
    id: string,
    updateDto: UpdateSessionMaterialDto,
  ): Promise<SessionMaterialEntity> {
    const material = await this.findOneBy({ id })

    if (updateDto.type || updateDto.file_path || updateDto.video_url || updateDto.external_link) {
      const updatedMaterial = { ...material, ...updateDto }
      this.validateMaterialTypeFields(updatedMaterial)
    }

    Object.assign(material, updateDto)
    return await this.sessionMaterialRepository.save(material)
  }

  async findFilteredSessionMaterials(
    filter: SessionMaterialFilterDto,
    pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: SessionMaterialEntity[] }> {
    const whereClause = this.buildWhereClause(filter)
    return await this.findAllWithPagination(whereClause, ['session'], pagination)
  }

  async findMaterialsBySession(sessionId: string): Promise<SessionMaterialEntity[]> {
    await this.validateSessionExists(sessionId)
    return await this.findMany({ session_id: sessionId }, ['session'])
  }

  async findMaterialsByType(type: SessionMaterialType): Promise<SessionMaterialEntity[]> {
    return await this.findMany({ type }, ['session'])
  }

  private buildWhereClause(
    filter: SessionMaterialFilterDto,
  ): FindManyOptions<SessionMaterialEntity>['where'] {
    const baseWhere = filter.toWhereClause()
    const materialWhere: any = { ...baseWhere }

    if (filter.title_search) {
      materialWhere.title = Like(`%${filter.title_search}%`)
    }

    if (filter.type) {
      materialWhere.type = filter.type
    }

    if (filter.session_id) {
      materialWhere.session_id = filter.session_id
    }

    return materialWhere
  }

  private async validateSessionExists(sessionId: string): Promise<void> {
    const session = await this.sessionRepository.findOneBy({ id: sessionId })
    if (!session) {
      throw new Error(`Session with ID ${sessionId} not found`)
    }
  }

  private validateMaterialTypeFields(material: CreateSessionMaterialDto | UpdateSessionMaterialDto): void {
    const { type, file_path, video_url, external_link } = material

    if (type === SessionMaterialType.FILE && !file_path) {
      throw new Error('file_path is required when type is FILE')
    }

    if (type === SessionMaterialType.VIDEO && !video_url) {
      throw new Error('video_url is required when type is VIDEO')
    }

    if (type === SessionMaterialType.LINK && !external_link) {
      throw new Error('external_link is required when type is LINK')
    }

    // Ensure only the appropriate field is set for the type
    if (type === SessionMaterialType.FILE && (video_url || external_link)) {
      throw new Error('Only file_path should be set when type is FILE')
    }

    if (type === SessionMaterialType.VIDEO && (file_path || external_link)) {
      throw new Error('Only video_url should be set when type is VIDEO')
    }

    if (type === SessionMaterialType.LINK && (file_path || video_url)) {
      throw new Error('Only external_link should be set when type is LINK')
    }
  }
} 
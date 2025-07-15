import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { ProgramLevel, ProgramStatus } from '@common/enums'
import { Injectable, Logger, BadRequestException } from '@nestjs/common'
import { FindManyOptions, In, Like } from 'typeorm'
import { TagRepository } from '../../tags/repositories/tag.repository'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import { SessionMaterialRepository } from '../../session-materials/repositories/session-material.repository'
import {
  CreateProgramDto,
  ProgramFilterDto,
  UpdateProgramDto,
  UpdateProgramDetailsDto,
  CreateProgramSessionsDto,
  CreateProgramSessionMaterialsDto,
  FinalizeProgramDto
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
  ) {
    super(programRepository)
  }

  async createProgram(createDto: CreateProgramDto): Promise<ProgramEntity> {
    const { tag_ids, ...programData } = createDto

    await this.validateUniqueTitle(programData.title)

    const program = this.programRepository.create({
      ...programData,
      status: ProgramStatus.DRAFT
    })

    if (tag_ids?.length) {
      const tags = await this.validateAndGetTags(tag_ids)
      program.tags = tags
    }

    return await this.programRepository.save(program)
  }

  async updateProgram(
    id: string,
    updateDto: UpdateProgramDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })
    const { tag_ids, ...updateData } = updateDto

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

    return await this.programRepository.save(program)
  }

  // Multi-step creation methods

  async updateProgramDetails(
    id: string,
    updateDto: UpdateProgramDetailsDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })

    this.validateStatusForUpdate(program, 'Program details have already been finalized')

    Object.assign(program, updateDto)
    program.status = ProgramStatus.DETAILS_ADDED

    return await this.programRepository.save(program)
  }

  async createProgramSessions(
    id: string,
    createDto: CreateProgramSessionsDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })

    this.validateStatusForUpdate(program, 'Program sessions have already been finalized')

    // Delete existing sessions first
    await this.sessionRepository.delete({ program_id: id })

    // Create new sessions
    const sessions = createDto.sessions.map(sessionData =>
      this.sessionRepository.create({
        ...sessionData,
        program_id: id
      })
    )

    await this.sessionRepository.save(sessions)

    program.status = ProgramStatus.SESSIONS_ADDED
    return await this.programRepository.save(program)
  }

  async createProgramSessionMaterials(
    id: string,
    createDto: CreateProgramSessionMaterialsDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })

    this.validateStatusForUpdate(program, 'Program session materials have already been finalized')

    // Get all sessions for this program
    const sessions = await this.sessionRepository.find({
      where: { program_id: id }
    })

    const sessionMap = new Map(sessions.map(s => [s.session_number, s.id]))

    // Delete existing session materials
    const sessionIds = sessions.map(s => s.id)
    if (sessionIds.length > 0) {
      await this.sessionMaterialRepository.delete({
        session_id: In(sessionIds)
      })
    }

    // Create new session materials
    const materials = createDto.materials.map(materialData => {
      const sessionId = sessionMap.get(materialData.session_number)
      if (!sessionId) {
        throw new BadRequestException(`Session ${materialData.session_number} not found`)
      }

      return this.sessionMaterialRepository.create({
        ...materialData,
        session_id: sessionId
      })
    })

    await this.sessionMaterialRepository.save(materials)

    program.status = ProgramStatus.MATERIALS_ADDED
    return await this.programRepository.save(program)
  }

  async finalizeProgram(
    id: string,
    finalizeDto: FinalizeProgramDto,
  ): Promise<ProgramEntity> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['tags']
    })

    if (!program) {
      throw new BadRequestException(`Program with ID ${id} not found`)
    }

    if (program.status === ProgramStatus.COMPLETE || program.status === ProgramStatus.PUBLISHED) {
      throw new BadRequestException('Program is already finalized')
    }

    // Validate all required fields are present
    this.validateProgramCompleteness(program)

    program.status = ProgramStatus.COMPLETE
    return await this.programRepository.save(program)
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

  private validateStatusForUpdate(program: ProgramEntity, message: string): void {
    if (program.status === ProgramStatus.COMPLETE || program.status === ProgramStatus.PUBLISHED) {
      throw new BadRequestException(message)
    }
  }

  private validateProgramCompleteness(program: ProgramEntity): void {
    const errors: string[] = []

    // Check basic info
    if (!program.title) errors.push('Title is required')
    if (!program.level) errors.push('Level is required')

    // Check details
    if (!program.software) errors.push('Software is required')
    if (!program.price) errors.push('Price is required')

    // Check if sessions exist
    // Note: We'll add this validation later when we have the session check

    if (errors.length > 0) {
      throw new BadRequestException(`Program is incomplete: ${errors.join(', ')}`)
    }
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
}

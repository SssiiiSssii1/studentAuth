import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { Injectable, Logger } from '@nestjs/common'
import {
  Between,
  FindManyOptions,
  LessThanOrEqual,
  Like,
  MoreThanOrEqual,
} from 'typeorm'
import { ProgramRepository } from '../../programs/repositories/program.repository'
import { CreateSessionDto, SessionFilterDto, UpdateSessionDto } from '../dtos'
import { SessionEntity } from '../entities/session.entity'
import { SessionRepository } from '../repositories/session.repository'

@Injectable()
export class SessionService extends AbstractService<SessionEntity> {
  protected readonly logger = new Logger(SessionService.name)

  constructor(
    private readonly sessionRepository: SessionRepository,
    private readonly programRepository: ProgramRepository,
  ) {
    super(sessionRepository)
  }

  async createSession(createDto: CreateSessionDto): Promise<SessionEntity> {
    const { program_id, session_number, ...sessionData } = createDto

    await this.validateProgramExists(program_id)
    await this.validateSessionNumber(program_id, session_number)

    const session = this.sessionRepository.create({
      ...sessionData,
      session_number,
      program_id,
    })

    return await this.sessionRepository.save(session)
  }

  async updateSession(
    id: string,
    updateDto: UpdateSessionDto,
  ): Promise<SessionEntity> {
    const session = await this.findOneBy({ id })
    const { session_number, ...updateData } = updateDto

    if (session_number && session_number !== session.session_number) {
      await this.validateSessionNumber(session.program_id, session_number, id)
    }

    Object.assign(session, updateData)
    if (session_number) {
      session.session_number = session_number
    }

    return await this.sessionRepository.save(session)
  }

  async findFilteredSessions(
    filter: SessionFilterDto,
    pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: SessionEntity[] }> {
    const whereClause = this.buildWhereClause(filter)
    const relations = ['program']

    return await this.findAllWithPagination(whereClause, relations, pagination)
  }

  async findSessionsByProgram(programId: string): Promise<SessionEntity[]> {
    await this.validateProgramExists(programId)

    return await this.sessionRepository.find({
      where: { program_id: programId },
      order: { session_number: 'ASC' },
    })
  }

  async reorderSessions(
    programId: string,
    sessionOrders: { id: string; session_number: number }[],
  ): Promise<void> {
    await this.validateProgramExists(programId)

    const sessions = await this.sessionRepository.find({
      where: { program_id: programId },
    })

    const sessionMap = new Map(sessions.map(s => [s.id, s]))

    for (const order of sessionOrders) {
      const session = sessionMap.get(order.id)
      if (!session) {
        throw new Error(`Session with ID "${order.id}" not found in program`)
      }
      session.session_number = order.session_number
    }

    await this.sessionRepository.save(Array.from(sessionMap.values()))
  }

  async getNextSessionNumber(programId: string): Promise<number> {
    const lastSession = await this.sessionRepository.findOne({
      where: { program_id: programId },
      order: { session_number: 'DESC' },
    })

    return lastSession ? lastSession.session_number + 1 : 1
  }

  private buildWhereClause(
    filter: SessionFilterDto,
  ): FindManyOptions<SessionEntity>['where'] {
    const baseWhere = filter.toWhereClause()
    const sessionWhere: any = { ...baseWhere }

    if (filter.title_search) {
      sessionWhere.title = Like(`%${filter.title_search}%`)
    }

    if (filter.program_id) {
      sessionWhere.program_id = filter.program_id
    }

    if (filter.session_number_min && filter.session_number_max) {
      sessionWhere.session_number = Between(
        filter.session_number_min,
        filter.session_number_max,
      )
    } else if (filter.session_number_min) {
      sessionWhere.session_number = MoreThanOrEqual(filter.session_number_min)
    } else if (filter.session_number_max) {
      sessionWhere.session_number = LessThanOrEqual(filter.session_number_max)
    }

    return sessionWhere
  }

  private async validateProgramExists(programId: string): Promise<void> {
    const program = await this.programRepository.findOne({
      where: { id: programId },
    })

    if (!program) {
      throw new Error(`Program with ID "${programId}" not found`)
    }
  }

  private async validateSessionNumber(
    programId: string,
    sessionNumber: number,
    excludeSessionId?: string,
  ): Promise<void> {
    const whereClause: any = {
      program_id: programId,
      session_number: sessionNumber,
    }

    if (excludeSessionId) {
      whereClause.id = { $ne: excludeSessionId }
    }

    const existingSession = await this.sessionRepository.findOne({
      where: whereClause,
    })

    if (existingSession) {
      throw new Error(
        `Session number ${sessionNumber} already exists in this program`,
      )
    }
  }
}

import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { ScheduledSessionStatus } from '@common/enums'
import { Injectable, Logger } from '@nestjs/common'
import { Between, FindManyOptions, LessThanOrEqual, MoreThanOrEqual } from 'typeorm'
import { ScheduledProgramRepository } from '../../scheduled-programs/repositories/scheduled-program.repository'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import {
  CreateScheduledSessionDto,
  ScheduledSessionFilterDto,
  UpdateScheduledSessionDto,
} from '../dtos'
import { ScheduledSessionEntity } from '../entities/scheduled-session.entity'
import { ScheduledSessionRepository } from '../repositories/scheduled-session.repository'

@Injectable()
export class ScheduledSessionService extends AbstractService<ScheduledSessionEntity> {
  protected readonly logger = new Logger(ScheduledSessionService.name)

  constructor(
    private readonly scheduledSessionRepository: ScheduledSessionRepository,
    private readonly scheduledProgramRepository: ScheduledProgramRepository,
    private readonly sessionRepository: SessionRepository,
  ) {
    super(scheduledSessionRepository)
  }

  async createScheduledSession(
    createDto: CreateScheduledSessionDto,
  ): Promise<ScheduledSessionEntity> {
    await this.validateScheduledProgramExists(createDto.scheduled_program_id)
    await this.validateSessionExists(createDto.session_id)
    await this.validateSessionBelongsToProgram(createDto.session_id, createDto.scheduled_program_id)
    this.validateTimeRange(createDto.start_time, createDto.end_time)

    return await this.create({
      ...createDto,
      status: createDto.status || ScheduledSessionStatus.SCHEDULED,
    })
  }

  async updateScheduledSession(
    id: string,
    updateDto: UpdateScheduledSessionDto,
  ): Promise<ScheduledSessionEntity> {
    const scheduledSession = await this.findOneBy({ id })

    if (updateDto.start_time || updateDto.end_time) {
      const startTime = updateDto.start_time || scheduledSession.start_time
      const endTime = updateDto.end_time || scheduledSession.end_time
      this.validateTimeRange(startTime, endTime)
    }

    if (updateDto.status) {
      this.validateStatusTransition(scheduledSession.status, updateDto.status)
    }

    Object.assign(scheduledSession, updateDto)
    return await this.scheduledSessionRepository.save(scheduledSession)
  }

  async findFilteredScheduledSessions(
    filter: ScheduledSessionFilterDto,
    pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: ScheduledSessionEntity[] }> {
    const whereClause = this.buildWhereClause(filter)
    return await this.findAllWithPagination(
      whereClause,
      ['scheduled_program', 'session'],
      pagination,
    )
  }

  async findScheduledSessionsByStatus(
    status: ScheduledSessionStatus,
  ): Promise<ScheduledSessionEntity[]> {
    return await this.findMany({ status }, ['scheduled_program', 'session'])
  }

  async findScheduledSessionsByProgram(
    scheduledProgramId: string,
  ): Promise<ScheduledSessionEntity[]> {
    await this.validateScheduledProgramExists(scheduledProgramId)
    return await this.findMany(
      { scheduled_program_id: scheduledProgramId },
      ['scheduled_program', 'session'],
    )
  }

  async findScheduledSessionsBySession(sessionId: string): Promise<ScheduledSessionEntity[]> {
    await this.validateSessionExists(sessionId)
    return await this.findMany({ session_id: sessionId }, ['scheduled_program', 'session'])
  }

  async findScheduledSessionsByDate(date: Date): Promise<ScheduledSessionEntity[]> {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)

    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    return await this.scheduledSessionRepository.find({
      where: {
        scheduled_date: Between(startOfDay, endOfDay),
      },
      relations: ['scheduled_program', 'session'],
      order: { start_time: 'ASC' },
    })
  }

  async findUpcomingScheduledSessions(): Promise<ScheduledSessionEntity[]> {
    const now = new Date()
    return await this.scheduledSessionRepository.find({
      where: {
        scheduled_date: MoreThanOrEqual(now),
        status: ScheduledSessionStatus.SCHEDULED,
      },
      relations: ['scheduled_program', 'session'],
      order: { scheduled_date: 'ASC', start_time: 'ASC' },
    })
  }

  async findOngoingScheduledSessions(): Promise<ScheduledSessionEntity[]> {
    return await this.findScheduledSessionsByStatus(ScheduledSessionStatus.ONGOING)
  }

  private buildWhereClause(
    filter: ScheduledSessionFilterDto,
  ): FindManyOptions<ScheduledSessionEntity>['where'] {
    const baseWhere = filter.toWhereClause()
    const scheduledSessionWhere: any = { ...baseWhere }

    if (filter.status) {
      scheduledSessionWhere.status = filter.status
    }

    if (filter.scheduled_program_id) {
      scheduledSessionWhere.scheduled_program_id = filter.scheduled_program_id
    }

    if (filter.session_id) {
      scheduledSessionWhere.session_id = filter.session_id
    }

    if (filter.scheduled_date_from && filter.scheduled_date_to) {
      scheduledSessionWhere.scheduled_date = Between(
        filter.scheduled_date_from,
        filter.scheduled_date_to,
      )
    } else if (filter.scheduled_date_from) {
      scheduledSessionWhere.scheduled_date = MoreThanOrEqual(filter.scheduled_date_from)
    } else if (filter.scheduled_date_to) {
      scheduledSessionWhere.scheduled_date = LessThanOrEqual(filter.scheduled_date_to)
    }

    return scheduledSessionWhere
  }

  private validateTimeRange(startTime: string, endTime: string): void {
    const start = this.parseTime(startTime)
    const end = this.parseTime(endTime)

    if (end <= start) {
      throw new Error('End time must be after start time')
    }
  }

  private parseTime(timeString: string): number {
    const [hours, minutes, seconds] = timeString.split(':').map(Number)
    return hours * 3600 + minutes * 60 + seconds
  }

  private validateStatusTransition(
    currentStatus: ScheduledSessionStatus,
    newStatus: ScheduledSessionStatus,
  ): void {
    const validTransitions: Record<ScheduledSessionStatus, ScheduledSessionStatus[]> = {
      [ScheduledSessionStatus.SCHEDULED]: [
        ScheduledSessionStatus.ONGOING,
        ScheduledSessionStatus.CANCELLED,
      ],
      [ScheduledSessionStatus.ONGOING]: [
        ScheduledSessionStatus.COMPLETED,
        ScheduledSessionStatus.CANCELLED,
      ],
      [ScheduledSessionStatus.COMPLETED]: [],
      [ScheduledSessionStatus.CANCELLED]: [],
    }

    if (!validTransitions[currentStatus].includes(newStatus)) {
      throw new Error(`Cannot transition from ${currentStatus} to ${newStatus}`)
    }
  }

  private async validateScheduledProgramExists(scheduledProgramId: string): Promise<void> {
    const scheduledProgram = await this.scheduledProgramRepository.findOneBy({
      id: scheduledProgramId,
    })
    if (!scheduledProgram) {
      throw new Error(`Scheduled program with ID ${scheduledProgramId} not found`)
    }
  }

  private async validateSessionExists(sessionId: string): Promise<void> {
    const session = await this.sessionRepository.findOneBy({ id: sessionId })
    if (!session) {
      throw new Error(`Session with ID ${sessionId} not found`)
    }
  }

  private async validateSessionBelongsToProgram(
    sessionId: string,
    scheduledProgramId: string,
  ): Promise<void> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId },
      relations: ['program'],
    })

    const scheduledProgram = await this.scheduledProgramRepository.findOne({
      where: { id: scheduledProgramId },
      relations: ['program'],
    })

    if (!session || !scheduledProgram) {
      throw new Error('Session or scheduled program not found')
    }

    if (session.program.id !== scheduledProgram.program.id) {
      throw new Error(
        'Session does not belong to the same program as the scheduled program',
      )
    }
  }
} 
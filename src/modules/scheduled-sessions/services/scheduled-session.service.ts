import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { Between, MoreThanOrEqual } from 'typeorm'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { Pagination } from '../../../common/dtos/pagination.dto'
import { ScheduledSessionStatus, ScheduledProgramStatus } from '../../../common/enums'
import { ScheduledProgramRepository } from '../../scheduled-programs/repositories/scheduled-program.repository'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import {
  CreateScheduledSessionDto,
  ScheduledSessionFilterDto,
  UpdateScheduledSessionDto,
  ScheduledSessionSummaryDto,
  ScheduledSessionDetailDto,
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
    await this.validateSessionBelongsToProgram(
      createDto.session_id,
      createDto.scheduled_program_id,
    )

    if (createDto.start_time && createDto.end_time) {
      this.validateTimeRange(createDto.start_time, createDto.end_time)
    }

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

      if (startTime && endTime) {
        this.validateTimeRange(startTime, endTime)
      }
    }

    // if (updateDto.status) {
    //   this.validateStatusTransition(scheduledSession.status, updateDto.status)
    // }

    Object.assign(scheduledSession, updateDto)
    return await this.scheduledSessionRepository.save(scheduledSession)
  }

  async findFilteredScheduledSessions(
    filter: ScheduledSessionFilterDto,
    pagination: Pagination,
  ): Promise<{
    totalCount: number
    pages: number
    items: ScheduledSessionEntity[]
  }> {
    const whereClause = filter.toWhereClause()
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
    return await this.findMany({ scheduled_program_id: scheduledProgramId }, [
      'scheduled_program',
      'session',
    ])
  }

  async findScheduledSessionsBySession(
    sessionId: string,
  ): Promise<ScheduledSessionEntity[]> {
    await this.validateSessionExists(sessionId)
    return await this.findMany({ session_id: sessionId }, [
      'scheduled_program',
      'session',
    ])
  }

  async findScheduledSessionsByDate(
    date: Date,
  ): Promise<ScheduledSessionEntity[]> {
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
    return await this.findScheduledSessionsByStatus(
      ScheduledSessionStatus.ONGOING,
    )
  }

  private validateTimeRange(startTime: string, endTime: string): void {
    const start = this.parseTime(startTime)
    const end = this.parseTime(endTime)

    if (end <= start) {
      throw new BadRequestException('End time must be after start time')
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
    const validTransitions: Record<
      ScheduledSessionStatus,
      ScheduledSessionStatus[]
    > = {
      [ScheduledSessionStatus.NOT_SCHEDULED]: [
        ScheduledSessionStatus.SCHEDULED,
        ScheduledSessionStatus.CANCELLED,
      ],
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
      throw new BadRequestException(
        `Cannot transition from ${currentStatus} to ${newStatus}`,
      )
    }
  }

  private async validateScheduledProgramExists(
    scheduledProgramId: string,
  ): Promise<void> {
    const scheduledProgram = await this.scheduledProgramRepository.findOneBy({
      id: scheduledProgramId,
    })
    if (!scheduledProgram) {
      throw new NotFoundException(
        `Scheduled program with ID ${scheduledProgramId} not found`,
      )
    }
  }

  private async validateSessionExists(sessionId: string): Promise<void> {
    const session = await this.sessionRepository.findOneBy({ id: sessionId })
    if (!session) {
      throw new NotFoundException(`Session with ID ${sessionId} not found`)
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
      throw new NotFoundException('Session or scheduled program not found')
    }

    if (session.program.id !== scheduledProgram.program.id) {
      throw new BadRequestException(
        'Session does not belong to the same program as the scheduled program',
      )
    }
  }

  /**
   * Transform entity to summary DTO for list views
   */
  private transformToSummaryDto(entity: ScheduledSessionEntity): ScheduledSessionSummaryDto {
    return {
      id: entity.id,
      scheduled_date: entity.scheduled_date,
      start_time: entity.start_time,
      end_time: entity.end_time,
      status: entity.status,
      is_selected: entity.is_selected,
      scheduled_program: {
        id: entity.scheduled_program?.id || '',
        start_date: entity.scheduled_program?.start_date || new Date(),
        end_date: entity.scheduled_program?.end_date || new Date(),
        status: entity.scheduled_program?.status || ScheduledProgramStatus.DRAFT,
        program_title: entity.scheduled_program?.program?.title || '',
        program_level: entity.scheduled_program?.program?.level || '',
      },
      session: {
        id: entity.session?.id || '',
        session_number: entity.session?.session_number || 0,
        title: entity.session?.title || '',
        thumbnail: entity.session?.thumbnail || null,
      },
      created_at: entity.created_at,
      updated_at: entity.updated_at,
    }
  }

  /**
   * Transform entity to detail DTO for single view
   */
  private transformToDetailDto(entity: ScheduledSessionEntity): ScheduledSessionDetailDto {
    return {
      id: entity.id,
      scheduled_date: entity.scheduled_date,
      start_time: entity.start_time,
      end_time: entity.end_time,
      status: entity.status,
      is_selected: entity.is_selected,
      scheduled_program: {
        id: entity.scheduled_program?.id || '',
        start_date: entity.scheduled_program?.start_date || new Date(),
        end_date: entity.scheduled_program?.end_date || new Date(),
        status: entity.scheduled_program?.status || ScheduledProgramStatus.DRAFT,
        program_title: entity.scheduled_program?.program?.title || '',
        program_level: entity.scheduled_program?.program?.level || '',
      },
      session: {
        id: entity.session?.id || '',
        session_number: entity.session?.session_number || 0,
        title: entity.session?.title || '',
        thumbnail: entity.session?.thumbnail || null,
      },
      created_at: entity.created_at,
      updated_at: entity.updated_at,
      deleted_at: entity.deleted_at || null,
    }
  }

  /**
   * Find all with lightweight summary DTOs
   */
  async findAllSummary(
    filter: ScheduledSessionFilterDto,
    pagination: Pagination,
  ): Promise<{
    totalCount: number
    pages: number
    items: ScheduledSessionSummaryDto[]
  }> {
    // Use minimal relations for list view
    const relations = ['scheduled_program', 'scheduled_program.program', 'session']

    const result = await this.findAllWithPagination(
      filter.toWhereClause(),
      relations,
      pagination,
    )

    return {
      totalCount: result.totalCount,
      pages: result.pages,
      items: result.items.map(item => this.transformToSummaryDto(item)),
    }
  }

  /**
   * Find one with detailed DTO
   */
  async findOneDetail(id: string): Promise<ScheduledSessionDetailDto> {
    const entity = await this.findOneBy({ id })
    return this.transformToDetailDto(entity)
  }
}

import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { ScheduledProgramStatus, ScheduledSessionStatus } from '@common/enums'
import { Injectable, Logger } from '@nestjs/common'
import {
  Between,
  FindManyOptions,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
} from 'typeorm'
import { InstructorRepository } from '../../instructors/repositories/instructor.repository'
import { ProgramRepository } from '../../programs/repositories/program.repository'
import { ScheduledSessionRepository } from '../../scheduled-sessions/repositories/scheduled-session.repository'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import {
  CreateScheduledProgramDto,
  ScheduledProgramFilterDto,
  UpdateScheduledProgramDto,
} from '../dtos'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramRepository } from '../repositories/scheduled-program.repository'

@Injectable()
export class ScheduledProgramService extends AbstractService<ScheduledProgramEntity> {
  protected readonly logger = new Logger(ScheduledProgramService.name)

  constructor(
    private readonly scheduledProgramRepository: ScheduledProgramRepository,
    private readonly programRepository: ProgramRepository,
    private readonly instructorRepository: InstructorRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly scheduledSessionRepository: ScheduledSessionRepository,
  ) {
    super(scheduledProgramRepository)
  }

  async createScheduledProgram(
    createDto: CreateScheduledProgramDto,
  ): Promise<ScheduledProgramEntity> {
    await this.validateProgramExists(createDto.program_id)
    this.validateDateRange(createDto.start_date, createDto.end_date)

    // Validate selected sessions if provided
    if (
      createDto.selected_session_ids &&
      createDto.selected_session_ids.length > 0
    ) {
      await this.validateSessionsBelongToProgram(
        createDto.program_id,
        createDto.selected_session_ids,
      )
    }

    const scheduledProgram = await this.create({
      ...createDto,
      status: createDto.status || ScheduledProgramStatus.DRAFT,
    })

    if (createDto.instructor_ids && createDto.instructor_ids.length > 0) {
      await this.assignInstructors(
        scheduledProgram.id,
        createDto.instructor_ids,
      )
    }

    // Create scheduled sessions based on selection
    await this.createScheduledSessions(
      scheduledProgram.id,
      createDto.program_id,
      createDto.selected_session_ids,
    )

    return await this.findOneBy({ id: scheduledProgram.id })
  }

  async updateScheduledProgram(
    id: string,
    updateDto: UpdateScheduledProgramDto,
  ): Promise<ScheduledProgramEntity> {
    const scheduledProgram = await this.findOneBy({ id })

    if (updateDto.start_date || updateDto.end_date) {
      const startDate = updateDto.start_date || scheduledProgram.start_date
      const endDate = updateDto.end_date || scheduledProgram.end_date
      this.validateDateRange(startDate, endDate)
    }

    if (updateDto.status) {
      this.validateStatusTransition(scheduledProgram.status, updateDto.status)
    }

    // Validate selected sessions if provided
    if (updateDto.selected_session_ids) {
      await this.validateSessionsBelongToProgram(
        scheduledProgram.program_id,
        updateDto.selected_session_ids,
      )
    }

    const { instructor_ids, selected_session_ids, ...updateData } = updateDto
    Object.assign(scheduledProgram, updateData)

    const savedProgram =
      await this.scheduledProgramRepository.save(scheduledProgram)

    if (instructor_ids !== undefined) {
      await this.assignInstructors(savedProgram.id, instructor_ids)
    }

    // Update scheduled sessions if session selection changed
    if (selected_session_ids !== undefined) {
      await this.updateScheduledSessions(
        savedProgram.id,
        savedProgram.program_id,
        selected_session_ids,
      )
    }

    return await this.findOneBy({ id: savedProgram.id })
  }

  async findFilteredScheduledPrograms(
    filter: ScheduledProgramFilterDto,
    pagination: Pagination,
  ): Promise<{
    totalCount: number
    pages: number
    items: ScheduledProgramEntity[]
  }> {
    const whereClause = this.buildWhereClause(filter)
    return await this.findAllWithPagination(
      whereClause,
      ['program', 'instructors'],
      pagination,
    )
  }

  async findScheduledProgramsByStatus(
    status: ScheduledProgramStatus,
  ): Promise<ScheduledProgramEntity[]> {
    return await this.findMany({ status }, ['program', 'instructors'])
  }

  async findScheduledProgramsByProgram(
    programId: string,
  ): Promise<ScheduledProgramEntity[]> {
    await this.validateProgramExists(programId)
    return await this.findMany({ program_id: programId }, [
      'program',
      'instructors',
    ])
  }

  async findScheduledProgramsByInstructor(
    instructorId: string,
  ): Promise<ScheduledProgramEntity[]> {
    await this.validateInstructorExists(instructorId)
    return await this.scheduledProgramRepository.find({
      where: { instructors: { id: instructorId } },
      relations: ['program', 'instructors'],
    })
  }

  async findActiveScheduledPrograms(): Promise<ScheduledProgramEntity[]> {
    return await this.findScheduledProgramsByStatus(
      ScheduledProgramStatus.ACTIVE,
    )
  }

  async assignInstructors(
    scheduledProgramId: string,
    instructorIds: string[],
  ): Promise<ScheduledProgramEntity> {
    const scheduledProgram = await this.scheduledProgramRepository.findOne({
      where: { id: scheduledProgramId },
      relations: ['instructors'],
    })

    if (!scheduledProgram) {
      throw new Error(
        `Scheduled program with ID ${scheduledProgramId} not found`,
      )
    }

    const instructors = await this.instructorRepository.findByIds(instructorIds)
    if (instructors.length !== instructorIds.length) {
      throw new Error('One or more instructors not found')
    }

    scheduledProgram.instructors = instructors
    return await this.scheduledProgramRepository.save(scheduledProgram)
  }

  private buildWhereClause(
    filter: ScheduledProgramFilterDto,
  ): FindManyOptions<ScheduledProgramEntity>['where'] {
    const baseWhere = filter.toWhereClause()
    const scheduledProgramWhere: any = { ...baseWhere }

    if (filter.status) {
      scheduledProgramWhere.status = filter.status
    }

    if (filter.program_id) {
      scheduledProgramWhere.program_id = filter.program_id
    }

    if (filter.instructor_id) {
      scheduledProgramWhere.instructors = { id: filter.instructor_id }
    }

    if (filter.start_date_from && filter.start_date_to) {
      scheduledProgramWhere.start_date = Between(
        filter.start_date_from,
        filter.start_date_to,
      )
    } else if (filter.start_date_from) {
      scheduledProgramWhere.start_date = MoreThanOrEqual(filter.start_date_from)
    } else if (filter.start_date_to) {
      scheduledProgramWhere.start_date = LessThanOrEqual(filter.start_date_to)
    }

    if (filter.end_date_from && filter.end_date_to) {
      scheduledProgramWhere.end_date = Between(
        filter.end_date_from,
        filter.end_date_to,
      )
    } else if (filter.end_date_from) {
      scheduledProgramWhere.end_date = MoreThanOrEqual(filter.end_date_from)
    } else if (filter.end_date_to) {
      scheduledProgramWhere.end_date = LessThanOrEqual(filter.end_date_to)
    }

    return scheduledProgramWhere
  }

  private validateDateRange(startDate: Date, endDate: Date): void {
    if (endDate <= startDate) {
      throw new Error('End date must be after start date')
    }
  }

  private validateStatusTransition(
    currentStatus: ScheduledProgramStatus,
    newStatus: ScheduledProgramStatus,
  ): void {
    const validTransitions: Record<
      ScheduledProgramStatus,
      ScheduledProgramStatus[]
    > = {
      [ScheduledProgramStatus.DRAFT]: [
        ScheduledProgramStatus.ACTIVE,
        ScheduledProgramStatus.CANCELLED,
      ],
      [ScheduledProgramStatus.ACTIVE]: [
        ScheduledProgramStatus.COMPLETED,
        ScheduledProgramStatus.CANCELLED,
      ],
      [ScheduledProgramStatus.COMPLETED]: [],
      [ScheduledProgramStatus.CANCELLED]: [],
    }

    if (!validTransitions[currentStatus].includes(newStatus)) {
      throw new Error(`Cannot transition from ${currentStatus} to ${newStatus}`)
    }
  }

  private async validateProgramExists(programId: string): Promise<void> {
    const program = await this.programRepository.findOneBy({ id: programId })
    if (!program) {
      throw new Error(`Program with ID ${programId} not found`)
    }
  }

  private async validateInstructorExists(instructorId: string): Promise<void> {
    const instructor = await this.instructorRepository.findOneBy({
      id: instructorId,
    })
    if (!instructor) {
      throw new Error(`Instructor with ID ${instructorId} not found`)
    }
  }

  private async validateSessionsBelongToProgram(
    programId: string,
    sessionIds: string[],
  ): Promise<void> {
    const sessions = await this.sessionRepository.find({
      where: {
        id: In(sessionIds),
        program_id: programId,
      },
    })

    if (sessions.length !== sessionIds.length) {
      const foundSessionIds = sessions.map(s => s.id)
      const missingSessionIds = sessionIds.filter(
        id => !foundSessionIds.includes(id),
      )
      throw new Error(
        `Sessions not found in program: ${missingSessionIds.join(', ')}`,
      )
    }
  }

  private async createScheduledSessions(
    scheduledProgramId: string,
    programId: string,
    selectedSessionIds?: string[],
  ): Promise<void> {
    // Get sessions to schedule
    let sessionsToSchedule

    if (selectedSessionIds && selectedSessionIds.length > 0) {
      // Use selected sessions
      sessionsToSchedule = await this.sessionRepository.find({
        where: {
          id: In(selectedSessionIds),
          program_id: programId,
        },
        order: { session_number: 'ASC' },
      })
    } else {
      // Use all sessions from the program
      sessionsToSchedule = await this.sessionRepository.find({
        where: { program_id: programId },
        order: { session_number: 'ASC' },
      })
    }

    // Create scheduled sessions (without specific dates/times for now)
    const scheduledSessions = sessionsToSchedule.map(session =>
      this.scheduledSessionRepository.create({
        scheduled_program_id: scheduledProgramId,
        session_id: session.id,
        scheduled_date: new Date(), // Placeholder - should be set by frontend later
        start_time: '09:00:00', // Placeholder
        end_time: '10:00:00', // Placeholder
        status: ScheduledSessionStatus.SCHEDULED,
      }),
    )

    await this.scheduledSessionRepository.save(scheduledSessions)
  }

  private async updateScheduledSessions(
    scheduledProgramId: string,
    programId: string,
    selectedSessionIds: string[],
  ): Promise<void> {
    // Delete existing scheduled sessions
    await this.scheduledSessionRepository.delete({
      scheduled_program_id: scheduledProgramId,
    })

    // Create new scheduled sessions
    await this.createScheduledSessions(
      scheduledProgramId,
      programId,
      selectedSessionIds,
    )
  }
}

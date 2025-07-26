import { Injectable, Logger, NotFoundException } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { Pagination } from '../../../common/dtos/pagination.dto'
import { ScheduledProgramStatus, ScheduledSessionStatus } from '../../../common/enums'
import { ScheduledSessionEntity } from '../../scheduled-sessions/entities/scheduled-session.entity'
import { SessionEntity } from '../../sessions/entities/session.entity'
import {
  CreateScheduledProgramDto,
  ScheduledProgramDetailDto,
  ScheduledProgramFilterDto,
  ScheduledProgramSummaryDto,
  UpdateScheduledProgramDto,
} from '../dtos'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramRepository } from '../repositories/scheduled-program.repository'
import { ScheduledProgramInstructorService } from './scheduled-program-instructor.service'
import { ScheduledProgramPricingService } from './scheduled-program-pricing.service'
import { ScheduledProgramTransformationService } from './scheduled-program-transformation.service'
import { ScheduledProgramValidationService } from './scheduled-program-validation.service'
import { ScheduledSessionManagementService } from './scheduled-session-management.service'

@Injectable()
export class ScheduledProgramService extends AbstractService<ScheduledProgramEntity> {
  protected readonly logger = new Logger(ScheduledProgramService.name)

  constructor(
    private readonly scheduledProgramRepository: ScheduledProgramRepository,
    private readonly dataSource: DataSource,
    private readonly validationService: ScheduledProgramValidationService,
    private readonly sessionManagementService: ScheduledSessionManagementService,
    private readonly pricingService: ScheduledProgramPricingService,
    private readonly transformationService: ScheduledProgramTransformationService,
    private readonly instructorService: ScheduledProgramInstructorService,
  ) {
    super(scheduledProgramRepository)
  }

  async createScheduledProgram(
    createDto: CreateScheduledProgramDto,
  ): Promise<ScheduledProgramEntity> {
    return await this.dataSource.transaction(async manager => {
      // Validation phase
      const program = await this.validationService.validateProgramExists(createDto.program_id)
      await this.validationService.validateProgramComplete(createDto.program_id)
      this.validationService.validateDateRange(createDto.start_date, createDto.end_date)
      this.validationService.validateDiscountPercentage(createDto.discount)

      // Validate sessions and instructors
      const selectedSessionIds = createDto.scheduled_sessions.map(s => s.session_id)
      await this.validationService.validateSessionsBelongToProgram(
        createDto.program_id,
        selectedSessionIds,
      )
      await this.validationService.validateInstructorsExist(createDto.instructor_ids)

      // Create the scheduled program
      const scheduledProgram = manager.create(ScheduledProgramEntity, {
        program: program,
        status: ScheduledProgramStatus.DRAFT,
        start_date: createDto.start_date,
        end_date: createDto.end_date,
        program_id: createDto.program_id,
        discount: createDto.discount,
      })

      const savedScheduledProgram = await manager.save(scheduledProgram)

      // Assign instructors and create sessions
      await this.instructorService.assignInstructorsWithManager(
        manager,
        savedScheduledProgram.id,
        createDto.instructor_ids,
      )

      await this.sessionManagementService.createAllScheduledSessionsWithManager(
        manager,
        savedScheduledProgram.id,
        createDto.program_id,
        createDto.scheduled_sessions,
      )

      return await this.findOneByWithManager(manager, savedScheduledProgram.id)
    })
  }

  async updateScheduledProgram(
    id: string,
    updateDto: UpdateScheduledProgramDto,
  ): Promise<ScheduledProgramEntity> {
    return await this.dataSource.transaction(async manager => {
      const scheduledProgram = await this.findOneBy({ id })

      // Validation phase
      if (updateDto.start_date || updateDto.end_date) {
        const startDate = updateDto.start_date || scheduledProgram.start_date
        const endDate = updateDto.end_date || scheduledProgram.end_date
        this.validationService.validateDateRange(startDate, endDate)
      }

      if (updateDto.discount !== undefined) {
        this.validationService.validateDiscountPercentage(updateDto.discount)
      }

      if (updateDto.scheduled_sessions) {
        const sessionIds = updateDto.scheduled_sessions.map(s => s.session_id)
        await this.validationService.validateSessionsBelongToProgram(
          scheduledProgram.program_id,
          sessionIds,
        )
      }

      if (updateDto.instructor_ids) {
        await this.validationService.validateInstructorsExist(updateDto.instructor_ids)
      }

      // Update basic program fields
      const { instructor_ids, scheduled_sessions, ...updateData } = updateDto
      Object.assign(scheduledProgram, updateData)

      const savedProgram = await manager.save(scheduledProgram)

      // Update instructors and sessions if provided
      if (instructor_ids !== undefined) {
        await this.instructorService.assignInstructorsWithManager(
          manager,
          savedProgram.id,
          instructor_ids,
        )
      }

      if (scheduled_sessions !== undefined) {
        await this.sessionManagementService.updateScheduledSessionsDynamically(
          manager,
          savedProgram.id,
          savedProgram.program_id,
          scheduled_sessions,
        )
      }

      return await this.findOneByWithManager(manager, savedProgram.id)
    })
  }

  async findFilteredScheduledPrograms(
    filter: ScheduledProgramFilterDto,
    pagination: Pagination,
  ): Promise<{
    totalCount: number
    pages: number
    items: ScheduledProgramEntity[]
  }> {
    const whereClause = filter.toWhereClause()
    return await this.findAllWithPagination(whereClause, ['program', 'instructors'], pagination)
  }

  async findScheduledProgramsByProgram(programId: string): Promise<ScheduledProgramEntity[]> {
    await this.validationService.validateProgramExists(programId)
    return await this.findMany({ program_id: programId }, ['program', 'instructors'])
  }

  async findScheduledProgramsByInstructor(instructorId: string): Promise<ScheduledProgramEntity[]> {
    await this.validationService.validateInstructorExists(instructorId)
    return await this.scheduledProgramRepository.find({
      where: { instructors: { id: instructorId } },
      relations: ['program', 'instructors'],
    })
  }

  async assignInstructors(
    scheduledProgramId: string,
    instructorIds: string[],
  ): Promise<ScheduledProgramEntity> {
    return await this.instructorService.assignInstructors(scheduledProgramId, instructorIds)
  }

  override async findOneBy(where: any): Promise<ScheduledProgramEntity> {
    const scheduledProgram = await this.scheduledProgramRepository.findOne({
      where,
      relations: ['program', 'instructors', 'scheduled_sessions', 'scheduled_sessions.session'],
      order: {
        scheduled_sessions: {
          session: {
            session_number: 'ASC',
          },
        },
      },
    })

    if (!scheduledProgram) {
      throw new NotFoundException(`Scheduled program not found`)
    }

    // Ensure all program sessions are represented in scheduled_sessions
    await this.ensureAllSessionsRepresented(scheduledProgram)

    return this.pricingService.addPricingInformation(scheduledProgram)
  }

  /**
   * Ensures all sessions from the base program are represented in the scheduled program,
   * creating virtual unselected scheduled sessions for any missing ones
   */
  private async ensureAllSessionsRepresented(scheduledProgram: ScheduledProgramEntity): Promise<void> {
    // Get all sessions from the base program
    const allProgramSessions = await this.dataSource.manager.find(SessionEntity, {
      where: { program: { id: scheduledProgram.program_id } },
      order: { session_number: 'ASC' },
    })

    // Get existing scheduled session IDs
    const existingSessionIds = new Set(
      scheduledProgram.scheduled_sessions?.map(ss => ss.session?.id).filter(Boolean) || []
    )

    // Find missing sessions
    const missingSessions = allProgramSessions.filter(session => !existingSessionIds.has(session.id))

    // Create virtual scheduled sessions for missing ones
    if (missingSessions.length > 0) {
      const virtualScheduledSessions = missingSessions.map(session => {
        const virtualScheduledSession = new ScheduledSessionEntity()
        // Don't set id for virtual sessions - it will be undefined
        virtualScheduledSession.scheduled_date = null
        virtualScheduledSession.start_time = null
        virtualScheduledSession.end_time = null
        virtualScheduledSession.status = ScheduledSessionStatus.NOT_SCHEDULED
        virtualScheduledSession.is_selected = false
        virtualScheduledSession.session = session
        virtualScheduledSession.scheduled_program = scheduledProgram
        virtualScheduledSession.created_at = new Date()
        virtualScheduledSession.updated_at = new Date()
        return virtualScheduledSession
      })

      // Add virtual sessions to the existing ones
      scheduledProgram.scheduled_sessions = [
        ...(scheduledProgram.scheduled_sessions || []),
        ...virtualScheduledSessions
      ]

      // Re-sort by session number
      scheduledProgram.scheduled_sessions.sort((a, b) =>
        (a.session?.session_number || 0) - (b.session?.session_number || 0)
      )
    }
  }

  override async findAllWithPagination(
    whereClause: any,
    relations: string[] = [],
    pagination: Pagination,
  ): Promise<{
    totalCount: number
    pages: number
    items: ScheduledProgramEntity[]
  }> {
    const defaultRelations = [
      'program',
      'instructors',
      'scheduled_sessions',
      'scheduled_sessions.session',
    ]
    const allRelations = [...new Set([...defaultRelations, ...relations])]

    const result = await super.findAllWithPagination(whereClause, allRelations, pagination)

    result.items = result.items.map(item => this.pricingService.addPricingInformation(item))

    return result
  }

  override async findMany(where: any, relations: string[] = []): Promise<ScheduledProgramEntity[]> {
    const defaultRelations = [
      'program',
      'instructors',
      'scheduled_sessions',
      'scheduled_sessions.session',
    ]
    const allRelations = [...new Set([...defaultRelations, ...relations])]

    const scheduledPrograms = await super.findMany(where, allRelations)
    return scheduledPrograms.map(program => this.pricingService.addPricingInformation(program))
  }

  /**
   * Find all with lightweight summary DTOs
   */
  async findAllSummary(
    filter: ScheduledProgramFilterDto,
    pagination: Pagination,
  ): Promise<{
    totalCount: number
    pages: number
    items: ScheduledProgramSummaryDto[]
  }> {
    const whereClause = filter.toWhereClause()
    const relations = ['program', 'instructors', 'scheduled_sessions']

    const result = await this.findAllWithPagination(whereClause, relations, pagination)

    return {
      totalCount: result.totalCount,
      pages: result.pages,
      items: result.items.map(item => this.transformationService.transformToSummaryDto(item)),
    }
  }

  /**
   * Find one with detailed DTO
   */
  async findOneDetail(id: string): Promise<ScheduledProgramDetailDto> {
    const entity = await this.findOneBy({ id })
    return this.transformationService.transformToDetailDto(entity)
  }

  // Helper method for transaction-based queries
  private async findOneByWithManager(
    manager: EntityManager,
    id: string,
  ): Promise<ScheduledProgramEntity> {
    const scheduledProgram = await manager.findOne(ScheduledProgramEntity, {
      where: { id },
      relations: ['program', 'instructors', 'scheduled_sessions', 'scheduled_sessions.session'],
      order: {
        scheduled_sessions: {
          session: {
            session_number: 'ASC',
          },
        },
      },
    })

    if (!scheduledProgram) {
      throw new NotFoundException(`Scheduled program not found`)
    }

    return this.pricingService.addPricingInformation(scheduledProgram)
  }

  // Expose utility methods from extracted services
  calculateDiscountedPrice(originalPrice: number, discountPercentage: number): number {
    return this.pricingService.calculateDiscountedPrice(originalPrice, discountPercentage)
  }

  validateDiscountPercentage(discount: number): void {
    this.validationService.validateDiscountPercentage(discount)
  }
}

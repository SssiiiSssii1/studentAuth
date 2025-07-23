import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common'
import { ProgramEntity } from '@src/modules/programs/entities/program.entity'
import { DataSource, EntityManager, In } from 'typeorm'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { Pagination } from '../../../common/dtos/pagination.dto'
import {
  ProgramStatus,
  ScheduledProgramStatus,
  ScheduledSessionStatus,
} from '../../../common/enums'
import { InstructorEntity } from '../../instructors/entities/instructor.entity'
import { InstructorRepository } from '../../instructors/repositories/instructor.repository'
import { ProgramRepository } from '../../programs/repositories/program.repository'
import { ScheduledSessionEntity } from '../../scheduled-sessions/entities/scheduled-session.entity'
import { ScheduledSessionRepository } from '../../scheduled-sessions/repositories/scheduled-session.repository'
import { SessionEntity } from '../../sessions/entities/session.entity'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import {
  CreateScheduledProgramDto,
  ScheduledProgramFilterDto,
  UpdateScheduledProgramDto,
  ScheduledProgramSummaryDto,
  ScheduledProgramDetailDto,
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
    private readonly dataSource: DataSource,
  ) {
    super(scheduledProgramRepository)
  }

  async createScheduledProgram(
    createDto: CreateScheduledProgramDto,
  ): Promise<ScheduledProgramEntity> {
    return await this.dataSource.transaction(async manager => {
      const program = await this.validateProgramExists(createDto.program_id)
      await this.validateProgramComplete(createDto.program_id)
      this.validateDateRange(createDto.start_date, createDto.end_date)

      // Validate discount percentage
      this.validateDiscountPercentage(createDto.discount)

      // Validate all provided session IDs belong to the program
      const selectedSessionIds = createDto.scheduled_sessions.map(s => s.session_id)
      await this.validateSessionsBelongToProgram(createDto.program_id, selectedSessionIds)

      // Validate instructor IDs
      for (const instructorId of createDto.instructor_ids) {
        await this.validateInstructorExists(instructorId)
      }

      // Create the scheduled program using transaction manager
      const scheduledProgram = manager.create(ScheduledProgramEntity, {
        program: program,
        status: ScheduledProgramStatus.DRAFT,
        start_date: createDto.start_date,
        end_date: createDto.end_date,
        program_id: createDto.program_id,
        discount: createDto.discount,
      })

      const savedScheduledProgram = await manager.save(scheduledProgram)

      // Assign instructors
      await this.assignInstructorsWithManager(
        manager,
        savedScheduledProgram.id,
        createDto.instructor_ids,
      )

      // Create scheduled sessions for ALL sessions in the program
      await this.createAllScheduledSessionsWithManager(
        manager,
        savedScheduledProgram.id,
        createDto.program_id,
        createDto.scheduled_sessions,
      )

      // Return the final result using transaction manager
      return await this.findOneByWithManager(manager, savedScheduledProgram.id)
    })
  }

  async updateScheduledProgram(
    id: string,
    updateDto: UpdateScheduledProgramDto,
  ): Promise<ScheduledProgramEntity> {
    return await this.dataSource.transaction(async manager => {
      const scheduledProgram = await this.findOneBy({ id })

      // Validate date range if provided
      if (updateDto.start_date || updateDto.end_date) {
        const startDate = updateDto.start_date || scheduledProgram.start_date
        const endDate = updateDto.end_date || scheduledProgram.end_date
        this.validateDateRange(startDate, endDate)
      }

      // Validate discount percentage
      if (updateDto.discount !== undefined) {
        this.validateDiscountPercentage(updateDto.discount)
      }

      // Validate scheduled sessions if provided
      if (updateDto.scheduled_sessions) {
        const sessionIds = updateDto.scheduled_sessions.map(s => s.session_id)
        await this.validateSessionsBelongToProgram(scheduledProgram.program_id, sessionIds)
      }

      // Validate instructor IDs if provided
      if (updateDto.instructor_ids) {
        for (const instructorId of updateDto.instructor_ids) {
          await this.validateInstructorExists(instructorId)
        }
      }

      // Update basic program fields
      const { instructor_ids, scheduled_sessions, ...updateData } = updateDto
      Object.assign(scheduledProgram, updateData)

      const savedProgram = await manager.save(scheduledProgram)

      // Update instructors if provided (replaces all existing)
      if (instructor_ids !== undefined) {
        await this.assignInstructorsWithManager(manager, savedProgram.id, instructor_ids)
      }

      // Update scheduled sessions if provided (handles add/remove/modify dynamically)
      if (scheduled_sessions !== undefined) {
        await this.updateScheduledSessionsDynamically(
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
    await this.validateProgramExists(programId)
    return await this.findMany({ program_id: programId }, ['program', 'instructors'])
  }

  async findScheduledProgramsByInstructor(instructorId: string): Promise<ScheduledProgramEntity[]> {
    await this.validateInstructorExists(instructorId)
    return await this.scheduledProgramRepository.find({
      where: { instructors: { id: instructorId } },
      relations: ['program', 'instructors'],
    })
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
      throw new NotFoundException(`Scheduled program with ID ${scheduledProgramId} not found`)
    }

    const instructors = await this.instructorRepository.find({
      where: {
        id: In(instructorIds),
      },
    })
    if (instructors.length !== instructorIds.length) {
      throw new NotFoundException('One or more instructors not found')
    }

    scheduledProgram.instructors = instructors
    return await this.scheduledProgramRepository.save(scheduledProgram)
  }

  private validateDateRange(startDate: Date, endDate: Date): void {
    const now = new Date()

    // Start date should not be in the past
    if (startDate < now) {
      throw new BadRequestException('Start date cannot be in the past')
    }

    // End date must be after start date
    if (endDate <= startDate) {
      throw new BadRequestException('End date must be after start date')
    }
  }

  private async validateProgramExists(programId: string): Promise<ProgramEntity> {
    const program = await this.programRepository.findOneBy({ id: programId })
    if (!program) {
      throw new NotFoundException(`Program with ID ${programId} not found`)
    }
    return program
  }

  private async validateProgramComplete(programId: string): Promise<void> {
    const program = await this.programRepository.findOne({
      where: { id: programId },
      relations: ['sessions', 'sessions.session_material'],
    })

    if (!program) {
      throw new NotFoundException(`Program with ID ${programId} not found`)
    }

    if (program.status !== ProgramStatus.COMPLETE) {
      throw new BadRequestException(
        'Only completed programs can be scheduled. Please complete the program first.',
      )
    }

    const missingFields = []
    if (!program.title) missingFields.push('title')
    if (!program.description) missingFields.push('description')
    if (!program.what_course_about) missingFields.push('course description')
    if (!program.software) missingFields.push('software')
    if (!program.level) missingFields.push('level')
    if (!program.price) missingFields.push('price')

    if (missingFields.length > 0) {
      throw new BadRequestException(
        `Program is missing required fields: ${missingFields.join(', ')}`,
      )
    }

    // Check if program has at least one session
    if (!program.sessions || program.sessions.length === 0) {
      throw new BadRequestException(
        'Program must have at least one session before it can be scheduled',
      )
    }

    // TODO: Uncomment this validation later if needed
    // Check if all sessions have session materials
    // const sessionsWithoutMaterials = program.sessions.filter(session => !session.session_material)

    // if (sessionsWithoutMaterials.length > 0) {
    //   const sessionNumbers = sessionsWithoutMaterials.map(s => s.session_number).join(', ')
    //   throw new BadRequestException(
    //     `Sessions ${sessionNumbers} are missing session materials. All sessions must have materials before the program can be scheduled.`,
    //   )
    // }
  }

  private async validateInstructorExists(instructorId: string): Promise<void> {
    const instructor = await this.instructorRepository.findOneBy({
      id: instructorId,
    })
    if (!instructor) {
      throw new NotFoundException(`Instructor with ID ${instructorId} not found`)
    }
  }

  private async validateSessionsBelongToProgram(
    programId: string,
    sessionIds: string[],
  ): Promise<void> {
    const sessions = await this.sessionRepository.find({
      where: {
        id: In(sessionIds),
        program: { id: programId },
      },
    })

    if (sessions.length !== sessionIds.length) {
      const foundSessionIds = sessions.map(s => s.id)
      const missingSessionIds = sessionIds.filter(id => !foundSessionIds.includes(id))
      throw new NotFoundException(`Sessions not found in program: ${missingSessionIds.join(', ')}`)
    }
  }

  private async createScheduledSessions(
    scheduledProgramId: string,
    programId: string,
    selectedSessionIds?: string[],
  ): Promise<void> {
    // Get the scheduled program entity
    const scheduledProgram = await this.scheduledProgramRepository.findOneBy({
      id: scheduledProgramId,
    })

    if (!scheduledProgram) {
      throw new NotFoundException(`Scheduled program with ID ${scheduledProgramId} not found`)
    }

    // Get sessions to schedule
    let sessionsToSchedule

    if (selectedSessionIds && selectedSessionIds.length > 0) {
      sessionsToSchedule = await this.sessionRepository.find({
        where: {
          id: In(selectedSessionIds),
          program: { id: programId },
        },
        order: { session_number: 'ASC' },
      })
    } else {
      // Use all sessions from the program
      sessionsToSchedule = await this.sessionRepository.find({
        where: { program: { id: programId } },
        order: { session_number: 'ASC' },
      })
    }

    const scheduledSessions = sessionsToSchedule.map(session => {
      const scheduledDate = null
      const startTime = null
      const endTime = null

      const status = this.determineScheduledSessionStatus(scheduledDate, startTime, endTime)

      const scheduledSession = this.scheduledSessionRepository.create({
        scheduled_date: scheduledDate,
        start_time: startTime,
        end_time: endTime,
        is_selected: false,
        status: status,
        scheduled_program: scheduledProgram,
        session: session,
      })

      return scheduledSession
    })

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
    await this.createScheduledSessions(scheduledProgramId, programId, selectedSessionIds)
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

    return this.addPricingInformation(scheduledProgram)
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
    // Always include scheduled_sessions relation
    const defaultRelations = [
      'program',
      'instructors',
      'scheduled_sessions',
      'scheduled_sessions.session',
    ]
    const allRelations = [...new Set([...defaultRelations, ...relations])]

    const result = await super.findAllWithPagination(whereClause, allRelations, pagination)

    result.items = result.items.map(item => this.addPricingInformation(item))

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
    return scheduledPrograms.map(program => this.addPricingInformation(program))
  }

  private addPricingInformation(scheduledProgram: ScheduledProgramEntity): ScheduledProgramEntity {
    if (scheduledProgram.program && scheduledProgram.program.price) {
      const originalPrice = Number(scheduledProgram.program.price)
      const discountPercentage = Number(scheduledProgram.discount) || 0

      let discountedPrice = originalPrice
      if (discountPercentage > 0) {
        discountedPrice = originalPrice * (1 - discountPercentage / 100)
      }
      (scheduledProgram as any).original_price = originalPrice
        ; (scheduledProgram as any).discounted_price = Number(discountedPrice.toFixed(2))
        ; (scheduledProgram as any).discount_amount = Number(
          (originalPrice - discountedPrice).toFixed(2),
        )
        ; (scheduledProgram as any).has_discount = discountPercentage > 0
    }

    return scheduledProgram
  }

  calculateDiscountedPrice(originalPrice: number, discountPercentage: number): number {
    if (discountPercentage <= 0 || discountPercentage > 100) {
      return originalPrice
    }

    const discountAmount = originalPrice * (discountPercentage / 100)
    return Number((originalPrice - discountAmount).toFixed(2))
  }

  validateDiscountPercentage(discount: number): void {
    if (discount < 0 || discount > 100) {
      throw new BadRequestException('Discount percentage must be between 0 and 100')
    }
  }

  private async assignInstructorsWithManager(
    manager: any,
    scheduledProgramId: string,
    instructorIds: string[],
  ): Promise<void> {
    if (instructorIds.length === 0) {
      return
    }

    // Validate instructors exist
    for (const instructorId of instructorIds) {
      await this.validateInstructorExists(instructorId)
    }

    const scheduledProgram = await manager.findOne(ScheduledProgramEntity, {
      where: { id: scheduledProgramId },
      relations: ['instructors'],
    })

    if (!scheduledProgram) {
      throw new NotFoundException(`Scheduled program with ID ${scheduledProgramId} not found`)
    }

    const instructors = await manager.find(InstructorEntity, {
      where: { id: In(instructorIds) },
    })

    scheduledProgram.instructors = instructors
    await manager.save(scheduledProgram)
  }

  private async createScheduledSessionsWithManager(
    manager: any,
    scheduledProgramId: string,
    programId: string,
    selectedSessionIds?: string[],
  ): Promise<void> {
    // Get the scheduled program entity
    const scheduledProgram = await manager.findOne(ScheduledProgramEntity, {
      where: { id: scheduledProgramId },
    })

    if (!scheduledProgram) {
      throw new NotFoundException(`Scheduled program with ID ${scheduledProgramId} not found`)
    }

    let sessionsToSchedule

    if (selectedSessionIds && selectedSessionIds.length > 0) {
      sessionsToSchedule = await manager.find(SessionEntity, {
        where: {
          id: In(selectedSessionIds),
          program: { id: programId },
        },
        order: { session_number: 'ASC' },
      })
    } else {
      // Use all sessions from the program
      sessionsToSchedule = await manager.find(SessionEntity, {
        where: { program: { id: programId } },
        order: { session_number: 'ASC' },
      })
    }

    const scheduledSessions = sessionsToSchedule.map((session: SessionEntity) => {
      const scheduledDate = null
      const startTime = null
      const endTime = null

      const status = this.determineScheduledSessionStatus(scheduledDate, startTime, endTime)

      const scheduledSession = manager.create(ScheduledSessionEntity, {
        scheduled_date: scheduledDate,
        start_time: startTime,
        end_time: endTime,
        is_selected: false,
        status: status,
        scheduled_program: scheduledProgram,
        session: session,
      })

      return scheduledSession
    })

    await manager.save(scheduledSessions)
  }

  private async createAllScheduledSessionsWithManager(
    manager: any,
    scheduledProgramId: string,
    programId: string,
    scheduledSessionsData: Array<{ session_id: string, scheduled_date: Date, start_time: string, end_time: string }>,
  ): Promise<void> {
    // Get the scheduled program entity
    const scheduledProgram = await manager.findOne(ScheduledProgramEntity, {
      where: { id: scheduledProgramId },
    })

    if (!scheduledProgram) {
      throw new NotFoundException(`Scheduled program with ID ${scheduledProgramId} not found`)
    }

    // Get ALL sessions from the program
    const allSessions = await manager.find(SessionEntity, {
      where: { program: { id: programId } },
      order: { session_number: 'ASC' },
    })

    // Create a map of provided session data
    const providedSessionsMap = new Map()
    scheduledSessionsData.forEach(data => {
      providedSessionsMap.set(data.session_id, data)
    })

    // Create scheduled sessions for ALL sessions
    const scheduledSessions = allSessions.map((session: SessionEntity) => {
      const providedData = providedSessionsMap.get(session.id)

      let scheduledDate = null
      let startTime = null
      let endTime = null
      let isSelected = false

      if (providedData) {
        // This session has scheduling data provided
        scheduledDate = providedData.scheduled_date
        startTime = providedData.start_time
        endTime = providedData.end_time
        // Only mark as selected if all required fields are provided and not null
        isSelected = scheduledDate !== null && startTime !== null && endTime !== null
      }

      // Auto-determine status based on whether date/time is properly set
      const status = this.determineScheduledSessionStatus(scheduledDate, startTime, endTime)

      const scheduledSession = manager.create(ScheduledSessionEntity, {
        scheduled_date: scheduledDate,
        start_time: startTime,
        end_time: endTime,
        status: status,
        is_selected: isSelected,
        scheduled_program: scheduledProgram,
        session: session,
      })

      return scheduledSession
    })

    await manager.save(scheduledSessions)
  }

  private async updateScheduledSessionsWithManager(
    manager: EntityManager,
    scheduledProgramId: string,
    programId: string,
    selectedSessionIds: string[],
  ): Promise<void> {
    // Delete existing scheduled sessions for this program
    await manager.delete(ScheduledSessionEntity, {
      scheduled_program_id: scheduledProgramId,
    })

    // Create new scheduled sessions based on selection
    await this.createScheduledSessionsWithManager(
      manager,
      scheduledProgramId,
      programId,
      selectedSessionIds,
    )
  }

  private async updateScheduledSessionsDynamically(
    manager: EntityManager,
    scheduledProgramId: string,
    programId: string,
    scheduledSessionsData: Array<{
      session_id: string
      scheduled_date?: Date | null
      start_time?: string | null
      end_time?: string | null
    }>,
  ): Promise<void> {
    // Get the scheduled program entity
    const scheduledProgram = await manager.findOne(ScheduledProgramEntity, {
      where: { id: scheduledProgramId },
    })

    if (!scheduledProgram) {
      throw new NotFoundException(`Scheduled program with ID ${scheduledProgramId} not found`)
    }

    // Get ALL sessions from the program
    const allSessions = await manager.find(SessionEntity, {
      where: { program: { id: programId } },
      order: { session_number: 'ASC' },
    })

    // Get existing scheduled sessions
    const existingScheduledSessions = await manager.find(ScheduledSessionEntity, {
      where: { scheduled_program: { id: scheduledProgramId } },
      relations: ['session'],
    })

    // Create a map of provided session updates
    const providedUpdatesMap = new Map()
    scheduledSessionsData.forEach(data => {
      providedUpdatesMap.set(data.session_id, data)
    })

    // Process each session in the program
    for (const session of allSessions) {
      const existingScheduledSession = existingScheduledSessions.find(
        ss => ss.session.id === session.id
      )
      const updateData = providedUpdatesMap.get(session.id)

      if (updateData) {
        // This session has update data provided
        const isSelected = updateData.scheduled_date !== null &&
          updateData.start_time !== null &&
          updateData.end_time !== null

        if (existingScheduledSession) {
          // Update existing scheduled session
          existingScheduledSession.scheduled_date = updateData.scheduled_date
          existingScheduledSession.start_time = updateData.start_time
          existingScheduledSession.end_time = updateData.end_time
          existingScheduledSession.is_selected = isSelected
          existingScheduledSession.status = this.determineScheduledSessionStatus(
            updateData.scheduled_date,
            updateData.start_time,
            updateData.end_time
          )

          await manager.save(existingScheduledSession)
        } else {
          // Create new scheduled session
          const newScheduledSession = manager.create(ScheduledSessionEntity, {
            scheduled_date: updateData.scheduled_date,
            start_time: updateData.start_time,
            end_time: updateData.end_time,
            is_selected: isSelected,
            status: this.determineScheduledSessionStatus(
              updateData.scheduled_date,
              updateData.start_time,
              updateData.end_time
            ),
            scheduled_program: scheduledProgram,
            session: session,
          })

          await manager.save(newScheduledSession)
        }
      } else if (existingScheduledSession) {
        // No update data provided, keep existing scheduled session as-is
        // This maintains existing sessions that weren't mentioned in the update
      } else {
        // No update data and no existing session - create unscheduled session
        const unscheduledSession = manager.create(ScheduledSessionEntity, {
          scheduled_date: null,
          start_time: null,
          end_time: null,
          is_selected: false,
          status: ScheduledSessionStatus.NOT_SCHEDULED,
          scheduled_program: scheduledProgram,
          session: session,
        })

        await manager.save(unscheduledSession)
      }
    }
  }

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

    return this.addPricingInformation(scheduledProgram)
  }

  /**
   * Determines the status of a scheduled session based on whether it has proper date/time set
   */
  private determineScheduledSessionStatus(
    scheduledDate: Date | null,
    startTime: string | null,
    endTime: string | null,
  ): ScheduledSessionStatus {
    // If any of the required scheduling fields are missing, it's not scheduled
    if (!scheduledDate || !startTime || !endTime) {
      return ScheduledSessionStatus.NOT_SCHEDULED
    }

    // If all scheduling fields are present, check if it's in the past, present, or future
    const now = new Date()
    const sessionDateTime = new Date(scheduledDate)

    // Parse start time and set it on the session date
    const [startHours, startMinutes] = startTime.split(':').map(Number)
    sessionDateTime.setHours(startHours, startMinutes, 0, 0)

    // If session has started
    if (sessionDateTime <= now) {
      // Parse end time to check if it's completed
      const endDateTime = new Date(scheduledDate)
      const [endHours, endMinutes] = endTime.split(':').map(Number)
      endDateTime.setHours(endHours, endMinutes, 0, 0)

      if (endDateTime <= now) {
        return ScheduledSessionStatus.COMPLETED
      } else {
        return ScheduledSessionStatus.ONGOING
      }
    }

    // Session is in the future
    return ScheduledSessionStatus.SCHEDULED
  }

  /**
   * Transform entity to summary DTO for list views
   */
  private transformToSummaryDto(entity: ScheduledProgramEntity): ScheduledProgramSummaryDto {
    const originalPrice = entity.program?.price ? Number(entity.program.price) : 0
    const discountPercentage = Number(entity.discount) || 0

    let discountedPrice = originalPrice
    let discountAmount = 0

    if (discountPercentage > 0 && originalPrice > 0) {
      discountedPrice = originalPrice * (1 - discountPercentage / 100)
      discountAmount = originalPrice - discountedPrice
    }

    // Count session statuses
    const totalSessions = entity.scheduled_sessions?.length || 0
    const scheduledCount = entity.scheduled_sessions?.filter(
      s => s.status === ScheduledSessionStatus.SCHEDULED || s.status === ScheduledSessionStatus.ONGOING || s.status === ScheduledSessionStatus.COMPLETED
    ).length || 0
    const notScheduledCount = totalSessions - scheduledCount

    return {
      id: entity.id,
      start_date: entity.start_date,
      end_date: entity.end_date,
      discount: entity.discount,
      status: entity.status,
      program: {
        id: entity.program?.id || '',
        title: entity.program?.title || '',
        level: entity.program?.level || '',
        software: entity.program?.software || '',
        course_card_photo: entity.program?.course_card_photo || null,
      },
      instructors: entity.instructors?.map(instructor => ({
        id: instructor.id,
        name: instructor.name,
      })) || [],
      original_price: originalPrice,
      discounted_price: Number(discountedPrice.toFixed(2)),
      discount_amount: Number(discountAmount.toFixed(2)),
      has_discount: discountPercentage > 0,
      total_sessions: totalSessions,
      scheduled_sessions_count: scheduledCount,
      not_scheduled_sessions_count: notScheduledCount,
      created_at: entity.created_at,
      updated_at: entity.updated_at,
    }
  }

  /**
   * Transform entity to detail DTO for single view
   */
  private transformToDetailDto(entity: ScheduledProgramEntity): ScheduledProgramDetailDto {
    const originalPrice = entity.program?.price ? Number(entity.program.price) : 0
    const discountPercentage = Number(entity.discount) || 0

    let discountedPrice = originalPrice
    let discountAmount = 0

    if (discountPercentage > 0 && originalPrice > 0) {
      discountedPrice = originalPrice * (1 - discountPercentage / 100)
      discountAmount = originalPrice - discountedPrice
    }

    return {
      id: entity.id,
      start_date: entity.start_date,
      end_date: entity.end_date,
      discount: entity.discount,
      status: entity.status,
      program: {
        id: entity.program?.id || '',
        title: entity.program?.title || '',
        description: entity.program?.description || '',
        what_course_about: entity.program?.what_course_about || '',
        level: entity.program?.level || '',
        software: entity.program?.software || '',
        course_card_photo: entity.program?.course_card_photo || null,
        course_details_gif: entity.program?.course_details_gif || null,
        preview_video: entity.program?.preview_video || null,
        price: entity.program?.price?.toString() || '0',
      },
      instructors: entity.instructors?.map(instructor => ({
        id: instructor.id,
        name: instructor.name,
        email: instructor.email,
        bio: instructor.bio,
      })) || [],
      scheduled_sessions: entity.scheduled_sessions?.map(scheduledSession => ({
        id: scheduledSession.id,
        scheduled_date: scheduledSession.scheduled_date,
        start_time: scheduledSession.start_time,
        end_time: scheduledSession.end_time,
        status: scheduledSession.status,
        session: {
          id: scheduledSession.session?.id || '',
          session_number: scheduledSession.session?.session_number || 0,
          title: scheduledSession.session?.title || '',
          description: scheduledSession.session?.description || '',
          thumbnail: scheduledSession.session?.thumbnail || null,
        },
        created_at: scheduledSession.created_at,
        updated_at: scheduledSession.updated_at,
      })) || [],
      original_price: originalPrice,
      discounted_price: Number(discountedPrice.toFixed(2)),
      discount_amount: Number(discountAmount.toFixed(2)),
      has_discount: discountPercentage > 0,
      created_at: entity.created_at,
      updated_at: entity.updated_at,
      deleted_at: entity.deleted_at || null,
    }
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

    // Use minimal relations for list view
    const relations = ['program', 'instructors', 'scheduled_sessions']

    const result = await this.findAllWithPagination(whereClause, relations, pagination)

    return {
      totalCount: result.totalCount,
      pages: result.pages,
      items: result.items.map(item => this.transformToSummaryDto(item)),
    }
  }

  /**
   * Find one with detailed DTO
   */
  async findOneDetail(id: string): Promise<ScheduledProgramDetailDto> {
    const entity = await this.findOneBy({ id })
    return this.transformToDetailDto(entity)
  }
}

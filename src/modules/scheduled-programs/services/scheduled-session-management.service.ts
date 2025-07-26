import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common'
import { EntityManager, In } from 'typeorm'
import { ScheduledSessionStatus } from '../../../common/enums'
import { ScheduledSessionEntity } from '../../scheduled-sessions/entities/scheduled-session.entity'
import { ScheduledSessionRepository } from '../../scheduled-sessions/repositories/scheduled-session.repository'
import { SessionEntity } from '../../sessions/entities/session.entity'
import { SessionRepository } from '../../sessions/repositories/session.repository'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'

@Injectable()
export class ScheduledSessionManagementService {
  private readonly logger = new Logger(ScheduledSessionManagementService.name)

  constructor(
    private readonly scheduledSessionRepository: ScheduledSessionRepository,
    private readonly sessionRepository: SessionRepository,
  ) { }

  async createScheduledSessions(
    scheduledProgramId: string,
    programId: string,
    selectedSessionIds?: string[],
  ): Promise<void> {
    // Get the scheduled program entity
    const scheduledProgram = await this.scheduledSessionRepository.manager.findOne(
      ScheduledProgramEntity,
      { where: { id: scheduledProgramId } },
    )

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

  async updateScheduledSessions(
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

  async createScheduledSessionsWithManager(
    manager: EntityManager,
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

  async createAllScheduledSessionsWithManager(
    manager: EntityManager,
    scheduledProgramId: string,
    programId: string,
    scheduledSessionsData: Array<{
      session_id: string
      scheduled_date: Date
      start_time: string
      end_time: string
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

  async updateScheduledSessionsWithManager(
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

  async updateScheduledSessionsDynamically(
    manager: EntityManager,
    scheduledProgramId: string,
    programId: string,
    scheduledSessionsData: Array<{
      session_id: string
      is_selected?: boolean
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
        ss => ss.session.id === session.id,
      )
      const updateData = providedUpdatesMap.get(session.id)

      if (updateData) {
        // This session has update data provided
        let finalScheduledDate = updateData.scheduled_date
        let finalStartTime = updateData.start_time
        let finalEndTime = updateData.end_time
        let isSelected = false

        // Handle explicit is_selected flag
        if (updateData.is_selected !== undefined) {
          if (updateData.is_selected === true) {
            // When selecting, require scheduling data
            if (!finalScheduledDate || !finalStartTime || !finalEndTime) {
              throw new BadRequestException(
                `Cannot select session ${session.id} without complete scheduling data (scheduled_date, start_time, end_time)`
              )
            }
            isSelected = true
          } else {
            // When explicitly deselecting, clear scheduling data
            finalScheduledDate = null
            finalStartTime = null
            finalEndTime = null
            isSelected = false
          }
        } else {
          // No explicit is_selected flag, determine based on data completeness
          isSelected = finalScheduledDate !== null && finalStartTime !== null && finalEndTime !== null
        }

        if (existingScheduledSession) {
          // Update existing scheduled session
          existingScheduledSession.scheduled_date = finalScheduledDate
          existingScheduledSession.start_time = finalStartTime
          existingScheduledSession.end_time = finalEndTime
          existingScheduledSession.is_selected = isSelected
          existingScheduledSession.status = this.determineScheduledSessionStatus(
            finalScheduledDate,
            finalStartTime,
            finalEndTime,
          )

          await manager.save(existingScheduledSession)
        } else {
          // Create new scheduled session
          const newScheduledSession = manager.create(ScheduledSessionEntity, {
            scheduled_date: finalScheduledDate,
            start_time: finalStartTime,
            end_time: finalEndTime,
            is_selected: isSelected,
            status: this.determineScheduledSessionStatus(
              finalScheduledDate,
              finalStartTime,
              finalEndTime,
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

  /**
   * Determines the status of a scheduled session based on whether it has proper date/time set
   */
  determineScheduledSessionStatus(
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
}

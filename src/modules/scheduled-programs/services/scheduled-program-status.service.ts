import { Injectable, Logger } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import { LessThanOrEqual } from 'typeorm'
import { ScheduledProgramStatus } from '../../../common/enums'
import { ScheduledProgramRepository } from '../repositories/scheduled-program.repository'

@Injectable()
export class ScheduledProgramStatusService {
  private readonly logger = new Logger(ScheduledProgramStatusService.name)

  constructor(
    private readonly scheduledProgramRepository: ScheduledProgramRepository,
  ) { }

  // Run every hour to check and update statuses
  @Cron(CronExpression.EVERY_HOUR)
  async updateScheduledProgramStatuses(): Promise<void> {
    this.logger.log('Starting scheduled program status update job')

    try {
      const now = new Date()

      await this.activateDraftPrograms(now)

      await this.completeActivePrograms(now)

      this.logger.log('Completed scheduled program status update job')
    } catch (error) {
      this.logger.error('Error during scheduled program status update:', error)
    }
  }

  private async activateDraftPrograms(now: Date): Promise<void> {
    const programsToActivate = await this.scheduledProgramRepository.find({
      where: {
        status: ScheduledProgramStatus.DRAFT,
        start_date: LessThanOrEqual(now),
      },
    })

    if (programsToActivate.length > 0) {
      this.logger.log(`Activating ${programsToActivate.length} draft programs`)

      for (const program of programsToActivate) {
        program.status = ScheduledProgramStatus.ACTIVE
        await this.scheduledProgramRepository.save(program)

        this.logger.log(`Activated scheduled program ${program.id}`)
      }
    }
  }

  private async completeActivePrograms(now: Date): Promise<void> {
    const programsToComplete = await this.scheduledProgramRepository.find({
      where: {
        status: ScheduledProgramStatus.ACTIVE,
        end_date: LessThanOrEqual(now),
      },
    })

    if (programsToComplete.length > 0) {
      this.logger.log(`Completing ${programsToComplete.length} active programs`)

      for (const program of programsToComplete) {
        program.status = ScheduledProgramStatus.COMPLETED
        await this.scheduledProgramRepository.save(program)

        this.logger.log(`Completed scheduled program ${program.id}`)
      }
    }
  }

  // Manual method to update a specific program's status
  async updateProgramStatus(programId: string): Promise<void> {
    const program = await this.scheduledProgramRepository.findOne({
      where: { id: programId },
    })

    if (!program) {
      this.logger.warn(`Scheduled program ${programId} not found`)
      return
    }

    const now = new Date()
    let newStatus = program.status

    // Determine what the status should be based on current time
    if (
      program.status === ScheduledProgramStatus.DRAFT &&
      program.start_date <= now
    ) {
      newStatus = ScheduledProgramStatus.ACTIVE
    } else if (
      program.status === ScheduledProgramStatus.ACTIVE &&
      program.end_date <= now
    ) {
      newStatus = ScheduledProgramStatus.COMPLETED
    }

    if (newStatus !== program.status) {
      program.status = newStatus
      await this.scheduledProgramRepository.save(program)

      this.logger.log(
        `Updated scheduled program ${programId} status from ${program.status} to ${newStatus}`,
      )
    }
  }

  // Get programs that need status updates (for monitoring/debugging)
  async getProgramsNeedingStatusUpdate(): Promise<{
    programsToActivate: number
    programsToComplete: number
  }> {
    const now = new Date()

    const programsToActivate = await this.scheduledProgramRepository.count({
      where: {
        status: ScheduledProgramStatus.DRAFT,
        start_date: LessThanOrEqual(now),
      },
    })

    const programsToComplete = await this.scheduledProgramRepository.count({
      where: {
        status: ScheduledProgramStatus.ACTIVE,
        end_date: LessThanOrEqual(now),
      },
    })

    return {
      programsToActivate,
      programsToComplete,
    }
  }
}

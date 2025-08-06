import { Injectable, Logger, NotFoundException } from '@nestjs/common'
import { EntityManager, In } from 'typeorm'
import { ManagementEntity } from '../../management/entities/management.entity'
import { ManagementRepository } from '../../management/repositories/management.repository'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramRepository } from '../repositories/scheduled-program.repository'
import { ScheduledProgramValidationService } from './scheduled-program-validation.service'

@Injectable()
export class ScheduledProgramInstructorService {
  private readonly logger = new Logger(ScheduledProgramInstructorService.name)

  constructor(
    private readonly scheduledProgramRepository: ScheduledProgramRepository,
    private readonly managementRepository: ManagementRepository,
    private readonly validationService: ScheduledProgramValidationService,
  ) { }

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

    const instructors = await this.managementRepository.find({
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

  async assignInstructorsWithManager(
    manager: EntityManager,
    scheduledProgramId: string,
    instructorIds: string[],
  ): Promise<void> {
    if (instructorIds.length === 0) {
      return
    }

    await this.validationService.validateInstructorsExist(instructorIds)

    const scheduledProgram = await manager.findOne(ScheduledProgramEntity, {
      where: { id: scheduledProgramId },
      relations: ['instructors'],
    })

    if (!scheduledProgram) {
      throw new NotFoundException(`Scheduled program with ID ${scheduledProgramId} not found`)
    }

    const instructors = await manager.find(ManagementEntity, {
      where: { id: In(instructorIds) },
    })

    scheduledProgram.instructors = instructors
    await manager.save(scheduledProgram)
  }
}

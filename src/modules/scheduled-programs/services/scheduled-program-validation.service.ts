import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common'
import { In } from 'typeorm'
import { ProgramStatus } from '../../../common/enums'
import { ManagementRepository } from '../../management/repositories/management.repository'
import { ProgramEntity } from '../../programs/entities/program.entity'
import { ProgramRepository } from '../../programs/repositories/program.repository'
import { SessionRepository } from '../../sessions/repositories/session.repository'

@Injectable()
export class ScheduledProgramValidationService {
  private readonly logger = new Logger(ScheduledProgramValidationService.name)

  constructor(
    private readonly programRepository: ProgramRepository,
    private readonly managementRepository: ManagementRepository,
    private readonly sessionRepository: SessionRepository,
  ) { }

  async validateProgramExists(programId: string): Promise<ProgramEntity> {
    const program = await this.programRepository.findOneBy({ id: programId })
    if (!program) {
      throw new NotFoundException(`Program with ID ${programId} not found`)
    }
    return program
  }

  async validateProgramComplete(programId: string): Promise<void> {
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

    // Check required fields
    this.validateProgramRequiredFields(program)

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

  async validateInstructorExists(instructorId: string): Promise<void> {
    const instructor = await this.managementRepository.findOneBy({
      id: instructorId,
    })
    if (!instructor) {
      throw new NotFoundException(`Instructor with ID ${instructorId} not found`)
    }
  }

  async validateInstructorsExist(instructorIds: string[]): Promise<void> {
    if (instructorIds.length === 0) return

    const instructors = await this.managementRepository.find({
      where: { id: In(instructorIds) },
    })

    if (instructors.length !== instructorIds.length) {
      const foundIds = instructors.map((i: any) => i.id)
      const missingIds = instructorIds.filter(id => !foundIds.includes(id))
      throw new NotFoundException(`Instructors not found: ${missingIds.join(', ')}`)
    }
  }

  async validateSessionsBelongToProgram(programId: string, sessionIds: string[]): Promise<void> {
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

  validateDateRange(startDate: Date, endDate: Date): void {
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

  validateDiscountPercentage(discount: number): void {
    if (discount < 0 || discount > 100) {
      throw new BadRequestException('Discount percentage must be between 0 and 100')
    }
  }

  validateProgramRequiredFields(program: ProgramEntity): void {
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
  }
}

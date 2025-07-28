import { ProgramStatus } from '@common/enums'
import { InstructorRepository } from '@modules/instructors/repositories/instructor.repository'
import { ProgramRepository } from '@modules/programs/repositories/program.repository'
import { SessionRepository } from '@modules/sessions/repositories/session.repository'
import { BadRequestException, NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { ScheduledProgramValidationService } from '../services/scheduled-program-validation.service'
import { ProgramLevel } from '@common/enums'

describe('ScheduledProgramValidationService', () => {
  let service: ScheduledProgramValidationService
  let mockProgramRepository: any
  let mockSessionRepository: any
  let mockInstructorRepository: any

  const mockProgramId = uuidv7()
  const mockSessionId = uuidv7()
  const mockInstructorId = uuidv7()

  const mockSession = {
    id: mockSessionId,
    title: 'Test Session',
  }

  const mockProgram = {
    id: mockProgramId,
    title: 'Test Program',
    description: 'Test program description',
    what_course_about: 'Test course description',
    software: 'photoshop',
    level: ProgramLevel.BEGINNER,
    price: 299.99,
    status: ProgramStatus.COMPLETE,
    sessions: [mockSession], // Add sessions to pass validation
  }

  const mockInstructor = {
    id: mockInstructorId,
    full_name: 'Test Instructor',
  }

  beforeEach(async () => {
    mockProgramRepository = {
      findOneBy: jest.fn(),
      findOne: jest.fn(),
    }

    mockSessionRepository = {
      find: jest.fn(),
    }

    mockInstructorRepository = {
      findBy: jest.fn(),
      find: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScheduledProgramValidationService,
        {
          provide: ProgramRepository,
          useValue: mockProgramRepository,
        },
        {
          provide: SessionRepository,
          useValue: mockSessionRepository,
        },
        {
          provide: InstructorRepository,
          useValue: mockInstructorRepository,
        },
      ],
    }).compile()

    service = module.get<ScheduledProgramValidationService>(ScheduledProgramValidationService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('validateProgramExists', () => {
    it('should return program when it exists', async () => {
      mockProgramRepository.findOneBy.mockResolvedValue(mockProgram)

      const result = await service.validateProgramExists(mockProgramId)

      expect(mockProgramRepository.findOneBy).toHaveBeenCalledWith({ id: mockProgramId })
      expect(result).toEqual(mockProgram)
    })

    it('should throw NotFoundException when program does not exist', async () => {
      mockProgramRepository.findOneBy.mockResolvedValue(null)

      await expect(service.validateProgramExists(mockProgramId)).rejects.toThrow(NotFoundException)
    })
  })

  describe('validateProgramComplete', () => {
    it('should pass validation when program is complete', async () => {
      mockProgramRepository.findOne.mockResolvedValue(mockProgram)

      await expect(service.validateProgramComplete(mockProgramId)).resolves.not.toThrow()
    })

    it('should throw BadRequestException when program is incomplete', async () => {
      const incompleteProgram = { ...mockProgram, status: ProgramStatus.INCOMPLETE }
      mockProgramRepository.findOne.mockResolvedValue(incompleteProgram)

      await expect(service.validateProgramComplete(mockProgramId)).rejects.toThrow(
        BadRequestException,
      )
    })

    it('should throw NotFoundException when program does not exist', async () => {
      mockProgramRepository.findOne.mockResolvedValue(null)

      await expect(service.validateProgramComplete(mockProgramId)).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('validateDateRange', () => {
    it('should pass validation for valid date range', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)

      const nextMonth = new Date()
      nextMonth.setMonth(nextMonth.getMonth() + 1)

      expect(() => service.validateDateRange(tomorrow, nextMonth)).not.toThrow()
    })

    it('should throw BadRequestException when end date is before start date', () => {
      const startDate = new Date('2024-03-15T09:00:00Z')
      const endDate = new Date('2024-01-15T18:00:00Z')

      expect(() => service.validateDateRange(startDate, endDate)).toThrow(BadRequestException)
    })

    it('should throw BadRequestException when dates are the same', () => {
      const date = new Date('2024-01-15T09:00:00Z')

      expect(() => service.validateDateRange(date, date)).toThrow(BadRequestException)
    })
  })

  describe('validateDiscountPercentage', () => {
    it('should pass validation for valid discount percentage', () => {
      expect(() => service.validateDiscountPercentage(15.5)).not.toThrow()
      expect(() => service.validateDiscountPercentage(0)).not.toThrow()
      expect(() => service.validateDiscountPercentage(100)).not.toThrow()
    })

    it('should throw BadRequestException for negative discount', () => {
      expect(() => service.validateDiscountPercentage(-5)).toThrow(BadRequestException)
    })

    it('should throw BadRequestException for discount over 100', () => {
      expect(() => service.validateDiscountPercentage(105)).toThrow(BadRequestException)
    })
  })

  describe('validateSessionsBelongToProgram', () => {
    it('should pass validation when all sessions belong to program', async () => {
      const sessionIds = [mockSessionId]
      mockSessionRepository.find.mockResolvedValue([mockSession])

      await expect(
        service.validateSessionsBelongToProgram(mockProgramId, sessionIds),
      ).resolves.not.toThrow()
    })

    it('should throw NotFoundException when some sessions do not belong to program', async () => {
      const sessionIds = [mockSessionId, uuidv7()]
      mockSessionRepository.find.mockResolvedValue([mockSession])

      await expect(
        service.validateSessionsBelongToProgram(mockProgramId, sessionIds),
      ).rejects.toThrow(NotFoundException)
    })

    it('should throw NotFoundException when no sessions found', async () => {
      const sessionIds = [mockSessionId]
      mockSessionRepository.find.mockResolvedValue([])

      await expect(
        service.validateSessionsBelongToProgram(mockProgramId, sessionIds),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('validateInstructorsExist', () => {
    it('should pass validation when all instructors exist', async () => {
      const instructorIds = [mockInstructorId]
      mockInstructorRepository.find.mockResolvedValue([mockInstructor])

      await expect(service.validateInstructorsExist(instructorIds)).resolves.not.toThrow()
    })

    it('should throw NotFoundException when some instructors do not exist', async () => {
      const instructorIds = [mockInstructorId, uuidv7()]
      mockInstructorRepository.find.mockResolvedValue([mockInstructor])

      await expect(service.validateInstructorsExist(instructorIds)).rejects.toThrow(
        NotFoundException,
      )
    })

    it('should throw NotFoundException when no instructors exist', async () => {
      const instructorIds = [mockInstructorId]
      mockInstructorRepository.find.mockResolvedValue([])

      await expect(service.validateInstructorsExist(instructorIds)).rejects.toThrow(
        NotFoundException,
      )
    })
  })
})

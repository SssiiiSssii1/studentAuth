import { InstructorRepository } from '@modules/instructors/repositories/instructor.repository'
import { NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { In } from 'typeorm'
import { v7 as uuidv7 } from 'uuid'
import { ScheduledProgramRepository } from '../repositories/scheduled-program.repository'
import { ScheduledProgramInstructorService } from '../services/scheduled-program-instructor.service'
import { ScheduledProgramValidationService } from '../services/scheduled-program-validation.service'

describe('ScheduledProgramInstructorService', () => {
  let service: ScheduledProgramInstructorService
  let mockScheduledProgramRepository: any
  let mockInstructorRepository: any
  let mockValidationService: any

  const mockScheduledProgramId = uuidv7()
  const mockInstructorId = uuidv7()

  const mockInstructor = {
    id: mockInstructorId,
    full_name: 'John Doe',
    email: 'john@example.com',
  }

  const mockScheduledProgram = {
    id: mockScheduledProgramId,
    instructors: [],
  }

  beforeEach(async () => {
    mockScheduledProgramRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
    }

    mockInstructorRepository = {
      find: jest.fn(),
    }

    mockValidationService = {
      validateInstructorsExist: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScheduledProgramInstructorService,
        {
          provide: ScheduledProgramRepository,
          useValue: mockScheduledProgramRepository,
        },
        {
          provide: InstructorRepository,
          useValue: mockInstructorRepository,
        },
        {
          provide: ScheduledProgramValidationService,
          useValue: mockValidationService,
        },
      ],
    }).compile()

    service = module.get<ScheduledProgramInstructorService>(ScheduledProgramInstructorService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('assignInstructors', () => {
    it('should assign instructors to scheduled program successfully', async () => {
      const instructorIds = [mockInstructorId]

      mockScheduledProgramRepository.findOne.mockResolvedValue(mockScheduledProgram)
      mockInstructorRepository.find.mockResolvedValue([mockInstructor])
      mockScheduledProgramRepository.save.mockResolvedValue({
        ...mockScheduledProgram,
        instructors: [mockInstructor],
      })

      const result = await service.assignInstructors(mockScheduledProgramId, instructorIds)

      expect(mockScheduledProgramRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockScheduledProgramId },
        relations: ['instructors'],
      })
      expect(mockInstructorRepository.find).toHaveBeenCalledWith({
        where: { id: In(instructorIds) },
      })
      expect(mockScheduledProgramRepository.save).toHaveBeenCalled()
      expect(result.instructors).toContain(mockInstructor)
    })

    it('should throw NotFoundException when scheduled program not found', async () => {
      mockScheduledProgramRepository.findOne.mockResolvedValue(null)

      await expect(
        service.assignInstructors(mockScheduledProgramId, [mockInstructorId]),
      ).rejects.toThrow(NotFoundException)
    })

    it('should throw NotFoundException when instructor not found', async () => {
      mockScheduledProgramRepository.findOne.mockResolvedValue(mockScheduledProgram)
      mockInstructorRepository.find.mockResolvedValue([]) // No instructors found

      await expect(
        service.assignInstructors(mockScheduledProgramId, [mockInstructorId]),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('assignInstructorsWithManager', () => {
    it('should assign instructors with entity manager successfully', async () => {
      const instructorIds = [mockInstructorId]
      const mockManager = {
        findOne: jest.fn(),
        find: jest.fn(),
        save: jest.fn(),
      }

      mockValidationService.validateInstructorsExist.mockResolvedValue(undefined)
      mockManager.findOne.mockResolvedValue(mockScheduledProgram)
      mockManager.find.mockResolvedValue([mockInstructor])
      mockManager.save.mockResolvedValue(undefined)

      await service.assignInstructorsWithManager(
        mockManager as any,
        mockScheduledProgramId,
        instructorIds,
      )

      expect(mockValidationService.validateInstructorsExist).toHaveBeenCalledWith(instructorIds)
      expect(mockManager.findOne).toHaveBeenCalled()
      expect(mockManager.find).toHaveBeenCalled()
      expect(mockManager.save).toHaveBeenCalled()
    })

    it('should return early when no instructor IDs provided', async () => {
      const mockManager = {
        findOne: jest.fn(),
        find: jest.fn(),
        save: jest.fn(),
      }

      await service.assignInstructorsWithManager(mockManager as any, mockScheduledProgramId, [])

      expect(mockValidationService.validateInstructorsExist).not.toHaveBeenCalled()
      expect(mockManager.findOne).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException when scheduled program not found in manager', async () => {
      const instructorIds = [mockInstructorId]
      const mockManager = {
        findOne: jest.fn(),
        find: jest.fn(),
        save: jest.fn(),
      }

      mockValidationService.validateInstructorsExist.mockResolvedValue(undefined)
      mockManager.findOne.mockResolvedValue(null)

      await expect(
        service.assignInstructorsWithManager(
          mockManager as any,
          mockScheduledProgramId,
          instructorIds,
        ),
      ).rejects.toThrow(NotFoundException)
    })
  })
})

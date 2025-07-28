import { Pagination } from '@common/dtos/pagination.dto'
import { ScheduledProgramStatus } from '@common/enums'
import { NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { DataSource } from 'typeorm'
import { v7 as uuidv7 } from 'uuid'
import { CreateScheduledProgramDto, UpdateScheduledProgramDto } from '../dtos'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramRepository } from '../repositories/scheduled-program.repository'
import { ScheduledProgramInstructorService } from '../services/scheduled-program-instructor.service'
import { ScheduledProgramPricingService } from '../services/scheduled-program-pricing.service'
import { ScheduledProgramTransformationService } from '../services/scheduled-program-transformation.service'
import { ScheduledProgramValidationService } from '../services/scheduled-program-validation.service'
import { ScheduledProgramService } from '../services/scheduled-program.service'
import { ScheduledSessionManagementService } from '../services/scheduled-session-management.service'

describe('ScheduledProgramService', () => {
  let service: ScheduledProgramService
  let mockRepository: any
  let mockDataSource: any
  let mockValidationService: any
  let mockSessionManagementService: any
  let mockPricingService: any
  let mockTransformationService: any
  let mockInstructorService: any
  let mockEntityManager: any

  const mockScheduledProgramId = uuidv7()
  const mockProgramId = uuidv7()
  const mockInstructorId = uuidv7()

  const mockScheduledProgram: ScheduledProgramEntity = {
    id: mockScheduledProgramId,
    start_date: new Date('2024-01-15T09:00:00Z'),
    end_date: new Date('2024-03-15T18:00:00Z'),
    discount: 15.5,
    status: ScheduledProgramStatus.DRAFT,
    program_id: mockProgramId,
    program: {
      id: mockProgramId,
      title: 'Test Program',
    } as any,
    instructors: [],
    scheduled_sessions: [],
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    mockEntityManager = {
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
    }

    mockRepository = {
      findOneBy: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
      find: jest.fn(),
      findAllWithPagination: jest.fn(),
      updateBy: jest.fn(),
      softDelete: jest.fn(),
      restore: jest.fn(),
      existsBy: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      target: ScheduledProgramEntity,
    }

    mockDataSource = {
      transaction: jest.fn().mockImplementation(callback => callback(mockEntityManager)),
      manager: {
        find: jest.fn(),
      },
    }

    mockValidationService = {
      validateProgramExists: jest.fn(),
      validateProgramComplete: jest.fn(),
      validateDateRange: jest.fn(),
      validateDiscountPercentage: jest.fn(),
      validateSessionsExist: jest.fn(),
      validateInstructorsExist: jest.fn(),
      validateSessionsBelongToProgram: jest.fn(),
    }

    mockSessionManagementService = {
      createScheduledSessions: jest.fn(),
      updateScheduledSessions: jest.fn(),
      updateScheduledSessionsDynamically: jest.fn(),
      createAllScheduledSessionsWithManager: jest.fn(),
    }

    mockPricingService = {
      calculateDiscountedPrice: jest.fn(),
      addPricingInformation: jest.fn(),
    }

    mockTransformationService = {
      transformToDetailDto: jest.fn(),
      transformToSummaryDto: jest.fn(),
    }

    mockInstructorService = {
      assignInstructors: jest.fn(),
      removeInstructors: jest.fn(),
      assignInstructorsWithManager: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScheduledProgramService,
        {
          provide: ScheduledProgramRepository,
          useValue: mockRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
        {
          provide: ScheduledProgramValidationService,
          useValue: mockValidationService,
        },
        {
          provide: ScheduledSessionManagementService,
          useValue: mockSessionManagementService,
        },
        {
          provide: ScheduledProgramPricingService,
          useValue: mockPricingService,
        },
        {
          provide: ScheduledProgramTransformationService,
          useValue: mockTransformationService,
        },
        {
          provide: ScheduledProgramInstructorService,
          useValue: mockInstructorService,
        },
      ],
    }).compile()

    service = module.get<ScheduledProgramService>(ScheduledProgramService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('createScheduledProgram', () => {
    it('should create scheduled program successfully', async () => {
      const createDto: CreateScheduledProgramDto = {
        program_id: mockProgramId,
        start_date: new Date('2024-01-15T09:00:00Z'),
        end_date: new Date('2024-03-15T18:00:00Z'),
        discount: 15.5,
        instructor_ids: [mockInstructorId],
        scheduled_sessions: [
          {
            session_id: uuidv7(),
            scheduled_date: new Date('2024-01-16T10:00:00Z'),
            start_time: '10:00:00',
            end_time: '12:00:00',
          },
        ],
      }

      const mockProgram = { id: mockProgramId, title: 'Test Program' }

      mockValidationService.validateProgramExists.mockResolvedValue(mockProgram)
      mockValidationService.validateProgramComplete.mockResolvedValue(undefined)
      mockValidationService.validateDateRange.mockReturnValue(undefined)
      mockValidationService.validateDiscountPercentage.mockReturnValue(undefined)
      mockValidationService.validateSessionsExist.mockResolvedValue(undefined)
      mockValidationService.validateInstructorsExist.mockResolvedValue(undefined)

      mockRepository.create.mockReturnValue(mockScheduledProgram)
      mockEntityManager.save.mockResolvedValue(mockScheduledProgram)
      mockEntityManager.findOne.mockResolvedValue(mockScheduledProgram) // For findOneByWithManager
      mockDataSource.manager.find.mockResolvedValue([]) // For ensureAllSessionsRepresented
      mockPricingService.addPricingInformation.mockReturnValue(mockScheduledProgram)
      mockSessionManagementService.createAllScheduledSessionsWithManager.mockResolvedValue(undefined)
      mockInstructorService.assignInstructorsWithManager.mockResolvedValue(undefined)

      const result = await service.createScheduledProgram(createDto)

      expect(mockValidationService.validateProgramExists).toHaveBeenCalledWith(createDto.program_id)
      expect(mockValidationService.validateProgramComplete).toHaveBeenCalledWith(
        createDto.program_id,
      )
      expect(mockValidationService.validateDateRange).toHaveBeenCalledWith(
        createDto.start_date,
        createDto.end_date,
      )
      expect(mockValidationService.validateDiscountPercentage).toHaveBeenCalledWith(
        createDto.discount,
      )
      expect(mockValidationService.validateSessionsBelongToProgram).toHaveBeenCalledWith(
        createDto.program_id,
        createDto.scheduled_sessions.map(s => s.session_id),
      )
      expect(mockValidationService.validateInstructorsExist).toHaveBeenCalledWith(
        createDto.instructor_ids,
      )
      expect(mockSessionManagementService.createAllScheduledSessionsWithManager).toHaveBeenCalled()
      expect(mockInstructorService.assignInstructorsWithManager).toHaveBeenCalled()
      expect(result).toEqual(mockScheduledProgram)
    })
  })

  describe('updateScheduledProgram', () => {
    it('should update scheduled program successfully', async () => {
      const updateDto: UpdateScheduledProgramDto = {
        start_date: new Date('2024-02-01T09:00:00Z'),
        end_date: new Date('2024-04-01T18:00:00Z'),
        discount: 20.0,
      }

      const updatedProgram = { ...mockScheduledProgram, ...updateDto }

      mockRepository.findOne.mockResolvedValue(mockScheduledProgram)
      mockDataSource.manager.find.mockResolvedValue([]) // For ensureAllSessionsRepresented
      mockPricingService.addPricingInformation.mockReturnValue(mockScheduledProgram)
      mockEntityManager.findOne.mockResolvedValue(updatedProgram) // For findOneByWithManager
      mockValidationService.validateDateRange.mockReturnValue(undefined)
      mockValidationService.validateDiscountPercentage.mockReturnValue(undefined)
      mockEntityManager.save.mockResolvedValue(updatedProgram)

      const result = await service.updateScheduledProgram(mockScheduledProgramId, updateDto)

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockScheduledProgramId },
        relations: ['program', 'instructors', 'scheduled_sessions', 'scheduled_sessions.session'],
        order: {
          scheduled_sessions: {
            session: {
              session_number: 'ASC',
            },
          },
        },
      })
      expect(mockValidationService.validateDateRange).toHaveBeenCalledWith(
        updateDto.start_date,
        updateDto.end_date,
      )
      expect(mockValidationService.validateDiscountPercentage).toHaveBeenCalledWith(
        updateDto.discount,
      )
      expect(result).toEqual(updatedProgram)
    })

    it('should throw NotFoundException when scheduled program not found', async () => {
      const updateDto: UpdateScheduledProgramDto = {
        discount: 20.0,
      }

      mockRepository.findOne.mockResolvedValue(null)

      await expect(
        service.updateScheduledProgram(mockScheduledProgramId, updateDto),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('findOneDetail', () => {
    it('should find scheduled program with details successfully', async () => {
      const programWithDetails = {
        ...mockScheduledProgram,
        program: { id: mockProgramId, title: 'Test Program' },
        instructors: [{ id: mockInstructorId, name: 'Test Instructor' }],
        scheduled_sessions: [],
      }

      const transformedDetails = {
        id: mockScheduledProgramId,
        title: 'Test Program',
        start_date: mockScheduledProgram.start_date,
        end_date: mockScheduledProgram.end_date,
        discount: mockScheduledProgram.discount,
        status: mockScheduledProgram.status,
      }

      mockRepository.findOne.mockResolvedValue(programWithDetails)
      mockDataSource.manager.find.mockResolvedValue([]) // No additional sessions needed
      mockPricingService.addPricingInformation.mockReturnValue(programWithDetails)
      mockTransformationService.transformToDetailDto.mockReturnValue(transformedDetails)

      const result = await service.findOneDetail(mockScheduledProgramId)

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockScheduledProgramId },
        relations: ['program', 'instructors', 'scheduled_sessions', 'scheduled_sessions.session'],
        order: {
          scheduled_sessions: {
            session: {
              session_number: 'ASC',
            },
          },
        },
      })
      expect(mockTransformationService.transformToDetailDto).toHaveBeenCalledWith(
        programWithDetails,
      )
      expect(result).toEqual(transformedDetails)
    })

    it('should throw NotFoundException when scheduled program not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await expect(service.findOneDetail(mockScheduledProgramId)).rejects.toThrow(NotFoundException)
    })
  })

  describe('findAllWithPagination', () => {
    it('should return paginated scheduled programs successfully', async () => {
      const mockPagination: Pagination = {
        page: 1,
        limit: 10,
        skip: 0,
        sortKey: 'created_at',
        sortAsc: 'DESC',
      }

      const mockPaginatedData = {
        items: [mockScheduledProgram],
        totalCount: 1,
      }

      mockRepository.findAllWithPagination.mockResolvedValue(mockPaginatedData)
      mockPricingService.addPricingInformation.mockReturnValue(mockScheduledProgram)

      const result = await service.findAllWithPagination({}, [], mockPagination)

      expect(mockRepository.findAllWithPagination).toHaveBeenCalledWith(
        {},
        ['program', 'instructors', 'scheduled_sessions', 'scheduled_sessions.session'],
        0,
        10,
        'created_at',
        'DESC',
        undefined,
      )
      expect(result).toEqual({
        totalCount: 1,
        pages: 1,
        items: [mockScheduledProgram],
      })
    })
  })

  describe('findOneBy', () => {
    it('should find scheduled program by condition successfully', async () => {
      const programWithSessions = {
        ...mockScheduledProgram,
        scheduled_sessions: [{ session: { id: 'session1' } }]
      }

      mockRepository.findOne.mockResolvedValue(programWithSessions)
      mockDataSource.manager.find.mockResolvedValue([]) // No additional sessions needed
      mockPricingService.addPricingInformation.mockReturnValue(programWithSessions)

      const result = await service.findOneBy({ id: mockScheduledProgramId })

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockScheduledProgramId },
        relations: ['program', 'instructors', 'scheduled_sessions', 'scheduled_sessions.session'],
        order: {
          scheduled_sessions: {
            session: {
              session_number: 'ASC',
            },
          },
        },
      })
      expect(result).toEqual(programWithSessions)
    })

    it('should throw NotFoundException when scheduled program not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await expect(service.findOneBy({ id: mockScheduledProgramId })).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('updateBy', () => {
    it('should update scheduled program successfully', async () => {
      const updateData = { discount: 25.0 }
      const updatedEntity = { ...mockScheduledProgram, discount: 25.0 }

      mockRepository.updateBy.mockResolvedValue({
        updateResult: { affected: 1 },
        updatedEntity,
      })

      const result = await service.updateBy({ id: mockScheduledProgramId }, updateData)

      expect(mockRepository.updateBy).toHaveBeenCalledWith(
        { id: mockScheduledProgramId },
        updateData,
      )
      expect(result).toEqual(updatedEntity)
    })
  })

  describe('softDeleteBy', () => {
    it('should soft delete scheduled program successfully', async () => {
      mockRepository.softDelete.mockResolvedValue({ affected: 1 })

      const result = await service.softDeleteBy({ id: mockScheduledProgramId })

      expect(mockRepository.softDelete).toHaveBeenCalledWith({ id: mockScheduledProgramId })
      expect(result).toEqual({ affected: 1 })
    })
  })

  describe('exists', () => {
    it('should return true when scheduled program exists', async () => {
      mockRepository.existsBy.mockResolvedValue(true)

      const result = await service.exists({ id: mockScheduledProgramId })

      expect(mockRepository.existsBy).toHaveBeenCalledWith({ id: mockScheduledProgramId })
      expect(result).toBe(true)
    })

    it('should return false when scheduled program does not exist', async () => {
      mockRepository.existsBy.mockResolvedValue(false)

      const result = await service.exists({ id: mockScheduledProgramId })

      expect(result).toBe(false)
    })
  })
})

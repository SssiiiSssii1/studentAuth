import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { ScheduledProgramStatusService } from '../services/scheduled-program-status.service'
import { ScheduledProgramRepository } from '../repositories/scheduled-program.repository'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramStatus } from '@common/enums'

describe('ScheduledProgramStatusService', () => {
  let service: ScheduledProgramStatusService
  let mockRepository: any

  const mockScheduledProgramId = uuidv7()

  const mockScheduledProgram: ScheduledProgramEntity = {
    id: mockScheduledProgramId,
    start_date: new Date('2024-01-15T09:00:00Z'),
    end_date: new Date('2024-03-15T18:00:00Z'),
    discount: 15.5,
    status: ScheduledProgramStatus.DRAFT,
    program_id: uuidv7(),
    program: null as any,
    instructors: [],
    scheduled_sessions: [],
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    mockRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
      count: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScheduledProgramStatusService,
        {
          provide: ScheduledProgramRepository,
          useValue: mockRepository,
        },
      ],
    }).compile()

    service = module.get<ScheduledProgramStatusService>(ScheduledProgramStatusService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('updateScheduledProgramStatuses', () => {
    it('should update program statuses successfully', async () => {
      const draftProgram = { ...mockScheduledProgram, status: ScheduledProgramStatus.DRAFT }
      const activeProgram = { ...mockScheduledProgram, status: ScheduledProgramStatus.ACTIVE }

      mockRepository.find
        .mockResolvedValueOnce([draftProgram]) // for activateDraftPrograms
        .mockResolvedValueOnce([activeProgram]) // for completeActivePrograms
      mockRepository.save.mockResolvedValue(mockScheduledProgram)

      await service.updateScheduledProgramStatuses()

      expect(mockRepository.find).toHaveBeenCalledTimes(2)
      expect(mockRepository.save).toHaveBeenCalledTimes(2)
    })

    it('should handle no programs needing updates', async () => {
      mockRepository.find.mockResolvedValue([])

      await service.updateScheduledProgramStatuses()

      expect(mockRepository.find).toHaveBeenCalledTimes(2)
      expect(mockRepository.save).not.toHaveBeenCalled()
    })
  })

  describe('updateProgramStatus', () => {
    it('should update program status from DRAFT to ACTIVE when start date passed', async () => {
      const pastDate = new Date('2020-01-01T09:00:00Z')
      const draftProgram = {
        ...mockScheduledProgram,
        status: ScheduledProgramStatus.DRAFT,
        start_date: pastDate
      }

      mockRepository.findOne.mockResolvedValue(draftProgram)
      mockRepository.save.mockResolvedValue({ ...draftProgram, status: ScheduledProgramStatus.ACTIVE })

      await service.updateProgramStatus(mockScheduledProgramId)

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockScheduledProgramId },
      })
      expect(mockRepository.save).toHaveBeenCalledWith({
        ...draftProgram,
        status: ScheduledProgramStatus.ACTIVE,
      })
    })

    it('should update program status from ACTIVE to COMPLETED when end date passed', async () => {
      const pastDate = new Date('2020-01-01T09:00:00Z')
      const activeProgram = {
        ...mockScheduledProgram,
        status: ScheduledProgramStatus.ACTIVE,
        end_date: pastDate
      }

      mockRepository.findOne.mockResolvedValue(activeProgram)
      mockRepository.save.mockResolvedValue({ ...activeProgram, status: ScheduledProgramStatus.COMPLETED })

      await service.updateProgramStatus(mockScheduledProgramId)

      expect(mockRepository.save).toHaveBeenCalledWith({
        ...activeProgram,
        status: ScheduledProgramStatus.COMPLETED,
      })
    })

    it('should not update status if no change needed', async () => {
      const futureDate = new Date('2030-01-01T09:00:00Z')
      const draftProgram = {
        ...mockScheduledProgram,
        status: ScheduledProgramStatus.DRAFT,
        start_date: futureDate
      }

      mockRepository.findOne.mockResolvedValue(draftProgram)

      await service.updateProgramStatus(mockScheduledProgramId)

      expect(mockRepository.save).not.toHaveBeenCalled()
    })

    it('should handle program not found', async () => {
      mockRepository.findOne.mockResolvedValue(null)

      await service.updateProgramStatus(mockScheduledProgramId)

      expect(mockRepository.save).not.toHaveBeenCalled()
    })
  })

  describe('getProgramsNeedingStatusUpdate', () => {
    it('should return count of programs needing status updates', async () => {
      mockRepository.count
        .mockResolvedValueOnce(3) // programs to activate
        .mockResolvedValueOnce(2) // programs to complete

      const result = await service.getProgramsNeedingStatusUpdate()

      expect(result).toEqual({
        programsToActivate: 3,
        programsToComplete: 2,
      })
      expect(mockRepository.count).toHaveBeenCalledTimes(2)
    })

    it('should return zero counts when no programs need updates', async () => {
      mockRepository.count.mockResolvedValue(0)

      const result = await service.getProgramsNeedingStatusUpdate()

      expect(result).toEqual({
        programsToActivate: 0,
        programsToComplete: 0,
      })
    })
  })
}) 
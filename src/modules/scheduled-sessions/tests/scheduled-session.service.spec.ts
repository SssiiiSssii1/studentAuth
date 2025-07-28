import { Pagination } from '@common/dtos/pagination.dto'
import { ScheduledSessionStatus } from '@common/enums'
import { ScheduledProgramRepository } from '@modules/scheduled-programs/repositories/scheduled-program.repository'
import { SessionRepository } from '@modules/sessions/repositories/session.repository'
import { NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { ScheduledSessionEntity } from '../entities/scheduled-session.entity'
import { ScheduledSessionRepository } from '../repositories/scheduled-session.repository'
import { ScheduledSessionService } from '../services/scheduled-session.service'

describe('ScheduledSessionService', () => {
  let service: ScheduledSessionService
  let mockRepository: any

  const mockScheduledSessionId = uuidv7()
  const mockScheduledProgramId = uuidv7()
  const mockSessionId = uuidv7()

  const mockScheduledSession: ScheduledSessionEntity = {
    id: mockScheduledSessionId,
    scheduled_date: new Date('2024-01-20T10:00:00Z'),
    start_time: '10:00:00',
    end_time: '12:00:00',
    status: ScheduledSessionStatus.SCHEDULED,
    is_selected: true,
    scheduled_program_id: mockScheduledProgramId,
    session_id: mockSessionId,
    scheduled_program: {
      id: mockScheduledProgramId,
      start_date: new Date('2024-01-15T09:00:00Z'),
      end_date: new Date('2024-03-15T18:00:00Z'),
    } as any,
    session: {
      id: mockSessionId,
      title: 'Test Session',
    } as any,

    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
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
      target: ScheduledSessionEntity,
    }

    // Create mocks for missing dependencies
    const mockScheduledProgramRepository = {
      findOneBy: jest.fn(),
    }

    const mockSessionRepository = {
      findOneBy: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScheduledSessionService,
        {
          provide: ScheduledSessionRepository,
          useValue: mockRepository,
        },
        {
          provide: ScheduledProgramRepository,
          useValue: mockScheduledProgramRepository,
        },
        {
          provide: SessionRepository,
          useValue: mockSessionRepository,
        },
      ],
    }).compile()

    service = module.get<ScheduledSessionService>(ScheduledSessionService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('findOneBy', () => {
    it('should find scheduled session by condition successfully', async () => {
      mockRepository.findOneBy.mockResolvedValue(mockScheduledSession)

      const result = await service.findOneBy({ id: mockScheduledSessionId })

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ id: mockScheduledSessionId })
      expect(result).toEqual(mockScheduledSession)
    })

    it('should throw NotFoundException when scheduled session not found', async () => {
      mockRepository.findOneBy.mockResolvedValue(null)

      await expect(service.findOneBy({ id: mockScheduledSessionId })).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('create', () => {
    it('should create scheduled session successfully', async () => {
      const createData = {
        scheduled_date: new Date('2024-01-20T10:00:00Z'),
        start_time: '10:00:00',
        end_time: '12:00:00',
        scheduled_program_id: mockScheduledProgramId,
        session_id: mockSessionId,
      }

      mockRepository.create.mockReturnValue(mockScheduledSession)
      mockRepository.save.mockResolvedValue(mockScheduledSession)

      const result = await service.create(createData)

      expect(mockRepository.create).toHaveBeenCalledWith(createData)
      expect(mockRepository.save).toHaveBeenCalledWith(mockScheduledSession)
      expect(result).toEqual(mockScheduledSession)
    })
  })

  describe('updateBy', () => {
    it('should update scheduled session successfully', async () => {
      const updateData = { start_time: '11:00:00', end_time: '13:00:00' }
      const updatedEntity = { ...mockScheduledSession, ...updateData }

      mockRepository.updateBy.mockResolvedValue({
        updateResult: { affected: 1 },
        updatedEntity,
      })

      const result = await service.updateBy({ id: mockScheduledSessionId }, updateData)

      expect(mockRepository.updateBy).toHaveBeenCalledWith(
        { id: mockScheduledSessionId },
        updateData,
      )
      expect(result).toEqual(updatedEntity)
    })

    it('should throw NotFoundException when no scheduled session updated', async () => {
      mockRepository.updateBy.mockResolvedValue({
        updateResult: { affected: 0 },
        updatedEntity: null,
      })

      await expect(service.updateBy({ id: mockScheduledSessionId }, {})).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('findAllWithPagination', () => {
    it('should return paginated scheduled sessions successfully', async () => {
      const mockPagination: Pagination = {
        page: 1,
        limit: 10,
        skip: 0,
        sortKey: 'scheduled_date',
        sortAsc: 'ASC',
      }

      const mockPaginatedData = {
        items: [mockScheduledSession],
        totalCount: 1,
      }

      mockRepository.findAllWithPagination.mockResolvedValue(mockPaginatedData)

      const result = await service.findAllWithPagination({}, [], mockPagination)

      expect(mockRepository.findAllWithPagination).toHaveBeenCalledWith(
        {},
        [],
        0,
        10,
        'scheduled_date',
        'ASC',
        undefined,
      )
      expect(result).toEqual({
        totalCount: 1,
        pages: 1,
        items: [mockScheduledSession],
      })
    })
  })

  describe('findMany', () => {
    it('should find multiple scheduled sessions successfully', async () => {
      const scheduledSessions = [mockScheduledSession]
      mockRepository.find.mockResolvedValue(scheduledSessions)

      const result = await service.findMany({ status: ScheduledSessionStatus.SCHEDULED })

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: ScheduledSessionStatus.SCHEDULED },
        relations: [],
      })
      expect(result).toEqual(scheduledSessions)
    })

    it('should find scheduled sessions with relations', async () => {
      const scheduledSessions = [mockScheduledSession]
      mockRepository.find.mockResolvedValue(scheduledSessions)

      const result = await service.findMany({ status: ScheduledSessionStatus.SCHEDULED }, [
        'scheduled_program',
        'session',
        'instructors',
      ])

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: ScheduledSessionStatus.SCHEDULED },
        relations: ['scheduled_program', 'session', 'instructors'],
      })
      expect(result).toEqual(scheduledSessions)
    })
  })

  describe('softDeleteBy', () => {
    it('should soft delete scheduled session successfully', async () => {
      mockRepository.softDelete.mockResolvedValue({ affected: 1 })

      const result = await service.softDeleteBy({ id: mockScheduledSessionId })

      expect(mockRepository.softDelete).toHaveBeenCalledWith({ id: mockScheduledSessionId })
      expect(result).toEqual({ affected: 1 })
    })

    it('should throw NotFoundException when no scheduled session to delete', async () => {
      mockRepository.softDelete.mockResolvedValue({ affected: 0 })

      await expect(service.softDeleteBy({ id: mockScheduledSessionId })).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('restoreSoftDeleteBy', () => {
    it('should restore soft deleted scheduled session successfully', async () => {
      mockRepository.restore.mockResolvedValue({ affected: 1 })

      const result = await service.restoreSoftDeleteBy({ id: mockScheduledSessionId })

      expect(mockRepository.restore).toHaveBeenCalledWith({ id: mockScheduledSessionId })
      expect(result).toEqual({ affected: 1 })
    })

    it('should throw NotFoundException when no scheduled session to restore', async () => {
      mockRepository.restore.mockResolvedValue({ affected: 0 })

      await expect(service.restoreSoftDeleteBy({ id: mockScheduledSessionId })).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('exists', () => {
    it('should return true when scheduled session exists', async () => {
      mockRepository.existsBy.mockResolvedValue(true)

      const result = await service.exists({ id: mockScheduledSessionId })

      expect(mockRepository.existsBy).toHaveBeenCalledWith({ id: mockScheduledSessionId })
      expect(result).toBe(true)
    })

    it('should return false when scheduled session does not exist', async () => {
      mockRepository.existsBy.mockResolvedValue(false)

      const result = await service.exists({ id: mockScheduledSessionId })

      expect(result).toBe(false)
    })
  })

  describe('deleteBy', () => {
    it('should hard delete scheduled session successfully', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 1 })

      const result = await service.deleteBy({ id: mockScheduledSessionId })

      expect(mockRepository.delete).toHaveBeenCalledWith({ id: mockScheduledSessionId })
      expect(result).toEqual({ affected: 1 })
    })

    it('should throw NotFoundException when no scheduled session to delete', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 0 })

      await expect(service.deleteBy({ id: mockScheduledSessionId })).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('count', () => {
    it('should count scheduled sessions successfully', async () => {
      mockRepository.count.mockResolvedValue(5)

      const result = await service.count({ status: ScheduledSessionStatus.SCHEDULED })

      expect(mockRepository.count).toHaveBeenCalledWith({
        where: { status: ScheduledSessionStatus.SCHEDULED },
      })
      expect(result).toBe(5)
    })

    it('should count all scheduled sessions when no conditions provided', async () => {
      mockRepository.count.mockResolvedValue(10)

      const result = await service.count()

      expect(mockRepository.count).toHaveBeenCalledWith({ where: {} })
      expect(result).toBe(10)
    })
  })
})

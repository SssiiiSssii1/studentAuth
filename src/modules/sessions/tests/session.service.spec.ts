import { Pagination } from '@common/dtos/pagination.dto'
import { StorageService } from '@common/services/storage/storage.service'
import { ProgramRepository } from '@modules/programs/repositories/program.repository'
import { ProgramService } from '@modules/programs/services/program.service'
import { UploadRepository } from '@modules/uploads/repositories/upload.repository'
import { UnifiedUploadService } from '@modules/uploads/services/unified-upload.service'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { CreateSessionDto } from '../dtos'
import { SessionEntity } from '../entities/session.entity'
import { SessionRepository } from '../repositories/session.repository'
import { SessionService } from '../services/session.service'

describe('SessionService', () => {
  let service: SessionService
  let mockSessionRepository: any

  const mockSessionId = uuidv7()
  const mockProgramId = uuidv7()

  const mockSessionEntity: SessionEntity = {
    id: mockSessionId,
    session_number: 1,
    title: 'Test Session',
    description: 'Test session description',
    thumbnail: 'https://example.com/thumbnail.jpg',
    program: null as any,
    program_id: mockProgramId,
    session_material: null as any,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    mockSessionRepository = {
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
      target: SessionEntity,
      manager: { count: jest.fn() },
    }

    // Create mocks for all dependencies
    const mockProgramService = {
      findOneBy: jest.fn(),
    }

    const mockUnifiedUploadService = {
      cleanupUploadsForDeletedEntity: jest.fn(),
    }

    const mockStorageService = {
      deleteFile: jest.fn(),
    }

    const mockProgramRepository = {
      findOneBy: jest.fn(),
    }

    const mockUploadRepository = {
      findOne: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionService,
        {
          provide: SessionRepository,
          useValue: mockSessionRepository,
        },
        {
          provide: ProgramService,
          useValue: mockProgramService,
        },
        {
          provide: UnifiedUploadService,
          useValue: mockUnifiedUploadService,
        },
        {
          provide: StorageService,
          useValue: mockStorageService,
        },
        {
          provide: ProgramRepository,
          useValue: mockProgramRepository,
        },
        {
          provide: UploadRepository,
          useValue: mockUploadRepository,
        },
      ],
    }).compile()

    service = module.get<SessionService>(SessionService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('inherited AbstractService methods', () => {
    it('should create session successfully', async () => {
      const createDto: CreateSessionDto = {
        title: 'New Session',
        description: 'New session description',
        program_id: mockProgramId,
      }

      mockSessionRepository.create.mockReturnValue(mockSessionEntity)
      mockSessionRepository.save.mockResolvedValue(mockSessionEntity)

      const result = await service.create(createDto)

      expect(mockSessionRepository.create).toHaveBeenCalledWith(createDto)
      expect(mockSessionRepository.save).toHaveBeenCalledWith(mockSessionEntity)
      expect(result).toEqual(mockSessionEntity)
    })

    it('should find session by conditions', async () => {
      mockSessionRepository.findOne.mockResolvedValue(mockSessionEntity)

      const result = await service.findOneBy({ id: mockSessionId })

      expect(mockSessionRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockSessionId },
        relations: ['program', 'session_material'],
      })
      expect(result).toEqual(mockSessionEntity)
    })

    it('should update session by conditions', async () => {
      const updateDto = { title: 'Updated Session' }
      const updatedSession = { ...mockSessionEntity, title: 'Updated Session' }

      mockSessionRepository.updateBy.mockResolvedValue({
        updateResult: { affected: 1 },
        updatedEntity: updatedSession,
      })

      const result = await service.updateBy({ id: mockSessionId }, updateDto)

      expect(mockSessionRepository.updateBy).toHaveBeenCalledWith({ id: mockSessionId }, updateDto)
      expect(result).toEqual(updatedSession)
    })

    it('should find sessions with pagination', async () => {
      const pagination: Pagination = {
        page: 1,
        limit: 10,
        skip: 0,
        sortKey: 'created_at',
        sortAsc: 'DESC',
      }

      mockSessionRepository.findAllWithPagination.mockResolvedValue({
        items: [mockSessionEntity],
        totalCount: 1,
      })

      const result = await service.findAllWithPagination({}, [], pagination)

      expect(mockSessionRepository.findAllWithPagination).toHaveBeenCalledWith(
        {},
        [],
        0,
        10,
        'created_at',
        'DESC',
        undefined,
      )
      expect(result).toEqual({
        totalCount: 1,
        pages: 1,
        items: [mockSessionEntity],
      })
    })

    it('should soft delete session', async () => {
      mockSessionRepository.find.mockResolvedValue([mockSessionEntity])
      mockSessionRepository.softRemove = jest.fn().mockResolvedValue(mockSessionEntity)
      // No scheduled sessions associated
      mockSessionRepository.manager.count.mockResolvedValue(0)

      const result = await service.softDeleteBy({ id: mockSessionId })

      expect(mockSessionRepository.find).toHaveBeenCalledWith({ where: { id: mockSessionId } })
      expect(mockSessionRepository.manager.count).toHaveBeenCalled()
      expect(result.affected).toBe(1)
    })

    it('should check if session exists', async () => {
      mockSessionRepository.existsBy.mockResolvedValue(true)

      const result = await service.exists({ id: mockSessionId })

      expect(mockSessionRepository.existsBy).toHaveBeenCalledWith({ id: mockSessionId })
      expect(result).toBe(true)
    })

    it('should count sessions', async () => {
      mockSessionRepository.count.mockResolvedValue(5)

      const result = await service.count({ session_number: 1 })

      expect(mockSessionRepository.count).toHaveBeenCalledWith({ where: { session_number: 1 } })
      expect(result).toBe(5)
    })

    it('should find multiple sessions', async () => {
      const sessions = [mockSessionEntity]
      mockSessionRepository.find.mockResolvedValue(sessions)

      const result = await service.findMany({ session_number: 1 })

      expect(mockSessionRepository.find).toHaveBeenCalledWith({
        where: { session_number: 1 },
        relations: [],
      })
      expect(result).toEqual(sessions)
    })
  })
})

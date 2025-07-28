import { Pagination } from '@common/dtos/pagination.dto'
import { StorageService } from '@common/services/storage/storage.service'
import { SessionRepository } from '@modules/sessions/repositories/session.repository'
import { UploadRepository } from '@modules/uploads/repositories/upload.repository'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { CreateSessionMaterialDto } from '../dtos'
import { SessionMaterialEntity } from '../entities/session-material.entity'
import { SessionMaterialRepository } from '../repositories/session-material.repository'
import { SessionMaterialService } from '../services/session-material.service'

describe('SessionMaterialService', () => {
  let service: SessionMaterialService
  let mockSessionMaterialRepository: any

  const mockSessionMaterialId = uuidv7()
  const mockSessionId = uuidv7()

  const mockSessionMaterialEntity: SessionMaterialEntity = {
    id: mockSessionMaterialId,
    files: [
      { title: 'File 1', file_url: 'https://example.com/file1.pdf' },
      { title: 'File 2', file_url: 'https://example.com/file2.pdf' },
    ],
    videos: [],
    links: [],
    session: null as any,
    session_id: mockSessionId,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    mockSessionMaterialRepository = {
      findOneBy: jest.fn(),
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
      target: SessionMaterialEntity,
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionMaterialService,
        {
          provide: SessionMaterialRepository,
          useValue: mockSessionMaterialRepository,
        },
        {
          provide: SessionRepository,
          useValue: {
            findOneBy: jest.fn(),
          },
        },
        {
          provide: StorageService,
          useValue: {
            deleteFile: jest.fn(),
          },
        },
        {
          provide: UploadRepository,
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<SessionMaterialService>(SessionMaterialService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('inherited AbstractService methods', () => {
    it('should create session material successfully', async () => {
      const createDto: CreateSessionMaterialDto = {
        session_id: mockSessionId,
        files: [{ title: 'New File', file_url: 'https://example.com/newfile.pdf' }],
      }

      mockSessionMaterialRepository.create.mockReturnValue(mockSessionMaterialEntity)
      mockSessionMaterialRepository.save.mockResolvedValue(mockSessionMaterialEntity)

      const result = await service.create(createDto)

      expect(mockSessionMaterialRepository.create).toHaveBeenCalledWith(createDto)
      expect(mockSessionMaterialRepository.save).toHaveBeenCalledWith(mockSessionMaterialEntity)
      expect(result).toEqual(mockSessionMaterialEntity)
    })

    it('should find session material by conditions', async () => {
      mockSessionMaterialRepository.findOneBy.mockResolvedValue(mockSessionMaterialEntity)

      const result = await service.findOneBy({ id: mockSessionMaterialId })

      expect(mockSessionMaterialRepository.findOneBy).toHaveBeenCalledWith({
        id: mockSessionMaterialId,
      })
      expect(result).toEqual(mockSessionMaterialEntity)
    })

    it('should update session material by conditions', async () => {
      const updateDto = {
        files: [{ title: 'Updated File', file_url: 'https://example.com/updated.pdf' }],
      }
      const updatedMaterial = {
        ...mockSessionMaterialEntity,
        files: [{ title: 'Updated File', file_url: 'https://example.com/updated.pdf' }],
      }

      mockSessionMaterialRepository.updateBy.mockResolvedValue({
        updateResult: { affected: 1 },
        updatedEntity: updatedMaterial,
      })

      const result = await service.updateBy({ id: mockSessionMaterialId }, updateDto)

      expect(mockSessionMaterialRepository.updateBy).toHaveBeenCalledWith(
        { id: mockSessionMaterialId },
        updateDto,
      )
      expect(result).toEqual(updatedMaterial)
    })

    it('should find session materials with pagination', async () => {
      const pagination: Pagination = {
        page: 1,
        limit: 10,
        skip: 0,
        sortKey: 'created_at',
        sortAsc: 'DESC',
      }

      mockSessionMaterialRepository.findAllWithPagination.mockResolvedValue({
        items: [mockSessionMaterialEntity],
        totalCount: 1,
      })

      const result = await service.findAllWithPagination({}, [], pagination)

      expect(mockSessionMaterialRepository.findAllWithPagination).toHaveBeenCalledWith(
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
        items: [mockSessionMaterialEntity],
      })
    })

    it('should soft delete session material', async () => {
      mockSessionMaterialRepository.softDelete.mockResolvedValue({ affected: 1 })

      const result = await service.softDeleteBy({ id: mockSessionMaterialId })

      expect(mockSessionMaterialRepository.softDelete).toHaveBeenCalledWith({
        id: mockSessionMaterialId,
      })
      expect(result).toEqual({ affected: 1 })
    })

    it('should check if session material exists', async () => {
      mockSessionMaterialRepository.existsBy.mockResolvedValue(true)

      const result = await service.exists({ id: mockSessionMaterialId })

      expect(mockSessionMaterialRepository.existsBy).toHaveBeenCalledWith({
        id: mockSessionMaterialId,
      })
      expect(result).toBe(true)
    })

    it('should count session materials', async () => {
      mockSessionMaterialRepository.count.mockResolvedValue(3)

      const result = await service.count({ session_id: mockSessionId })

      expect(mockSessionMaterialRepository.count).toHaveBeenCalledWith({
        where: { session_id: mockSessionId },
      })
      expect(result).toBe(3)
    })

    it('should find multiple session materials', async () => {
      const materials = [mockSessionMaterialEntity]
      mockSessionMaterialRepository.find.mockResolvedValue(materials)

      const result = await service.findMany({ session_id: mockSessionId })

      expect(mockSessionMaterialRepository.find).toHaveBeenCalledWith({
        where: { session_id: mockSessionId },
        relations: [],
      })
      expect(result).toEqual(materials)
    })
  })
})

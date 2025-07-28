import { Pagination } from '@common/dtos/pagination.dto'
import { UploadStatus } from '@common/enums'
import { StorageService } from '@common/services/storage/storage.service'
import { ProgramRepository } from '@modules/programs/repositories/program.repository'
import { SessionMaterialRepository } from '@modules/session-materials/repositories/session-material.repository'
import { SessionMaterialService } from '@modules/session-materials/services/session-material.service'
import { SessionRepository } from '@modules/sessions/repositories/session.repository'
import { NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { UploadEntity } from '../entities/upload.entity'
import { UploadRepository } from '../repositories/upload.repository'
import { FileLibraryService } from '../services/file-library.service'

describe('FileLibraryService', () => {
  let service: FileLibraryService
  let mockRepository: any

  const mockUploadId = uuidv7()

  const mockUploadEntity: UploadEntity = {
    id: mockUploadId,
    file_name: 'test-file.pdf',
    original_file_name: 'test-file.pdf',
    file_path: 'documents/test-file.pdf',
    file_type: 'application/pdf',
    file_size: 1024000,
    file_hash: 'abc123',
    status: UploadStatus.VALIDATED,
    entity_type: 'program' as any,
    entity_id: uuidv7(),
    field: 'course_card_photo' as any,
    category: 'document' as any,
    extension: 'pdf',
    rejection_reason: 'test reason',
    uploaded_at: new Date(),
    validated_at: new Date(),
    usage_count: 1,
    presigned_url_used: false,
    presigned_url_expires_at: new Date(),
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    mockRepository = {
      findOneBy: jest.fn(),
      find: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
      findAllWithPagination: jest.fn(),
      updateBy: jest.fn(),
      softDelete: jest.fn(),
      restore: jest.fn(),
      existsBy: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      target: UploadEntity,
    }

    // Create mocks for all dependencies
    const mockStorageService = {
      deleteFile: jest.fn(),
      generateSignedUrl: jest.fn(),
    }

    const mockProgramRepository = {
      findOneBy: jest.fn(),
    }

    const mockSessionMaterialRepository = {
      findOneBy: jest.fn(),
    }

    const mockSessionMaterialService = {
      findOneBy: jest.fn(),
    }

    const mockSessionRepository = {
      findOneBy: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FileLibraryService,
        {
          provide: UploadRepository,
          useValue: mockRepository,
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
          provide: SessionMaterialRepository,
          useValue: mockSessionMaterialRepository,
        },
        {
          provide: SessionMaterialService,
          useValue: mockSessionMaterialService,
        },
        {
          provide: SessionRepository,
          useValue: mockSessionRepository,
        },
      ],
    }).compile()

    service = module.get<FileLibraryService>(FileLibraryService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('findOneBy', () => {
    it('should find upload by condition successfully', async () => {
      mockRepository.findOneBy.mockResolvedValue(mockUploadEntity)

      const result = await service.findOneBy({ id: mockUploadId })

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ id: mockUploadId })
      expect(result).toEqual(mockUploadEntity)
    })

    it('should throw NotFoundException when upload not found', async () => {
      mockRepository.findOneBy.mockResolvedValue(null)

      await expect(service.findOneBy({ id: mockUploadId })).rejects.toThrow(NotFoundException)
    })
  })

  describe('findAllWithPagination', () => {
    it('should return paginated uploads successfully', async () => {
      const mockPagination: Pagination = {
        page: 1,
        limit: 10,
        skip: 0,
        sortKey: 'created_at',
        sortAsc: 'DESC',
      }

      const mockPaginatedData = {
        items: [mockUploadEntity],
        totalCount: 1,
      }

      mockRepository.findAllWithPagination.mockResolvedValue(mockPaginatedData)

      const result = await service.findAllWithPagination({}, [], mockPagination)

      expect(mockRepository.findAllWithPagination).toHaveBeenCalledWith(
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
        items: [mockUploadEntity],
      })
    })
  })

  describe('create', () => {
    it('should create upload successfully', async () => {
      const createData = {
        file_name: 'new-file.pdf',
        original_file_name: 'new-file.pdf',
        file_path: 'documents/new-file.pdf',
        file_type: 'application/pdf',
        file_size: 2048000,
      }

      mockRepository.create.mockReturnValue(mockUploadEntity)
      mockRepository.save.mockResolvedValue(mockUploadEntity)

      const result = await service.create(createData)

      expect(mockRepository.create).toHaveBeenCalledWith(createData)
      expect(mockRepository.save).toHaveBeenCalledWith(mockUploadEntity)
      expect(result).toEqual(mockUploadEntity)
    })
  })

  describe('updateBy', () => {
    it('should update upload successfully', async () => {
      const updateData = { usage_count: 2 }
      const updatedEntity = { ...mockUploadEntity, usage_count: 2 }

      mockRepository.updateBy.mockResolvedValue({
        updateResult: { affected: 1 },
        updatedEntity,
      })

      const result = await service.updateBy({ id: mockUploadId }, updateData)

      expect(mockRepository.updateBy).toHaveBeenCalledWith({ id: mockUploadId }, updateData)
      expect(result).toEqual(updatedEntity)
    })
  })

  describe('softDeleteBy', () => {
    it('should soft delete upload successfully', async () => {
      mockRepository.softDelete.mockResolvedValue({ affected: 1 })

      const result = await service.softDeleteBy({ id: mockUploadId })

      expect(mockRepository.softDelete).toHaveBeenCalledWith({ id: mockUploadId })
      expect(result).toEqual({ affected: 1 })
    })

    it('should throw NotFoundException when no upload to delete', async () => {
      mockRepository.softDelete.mockResolvedValue({ affected: 0 })

      await expect(service.softDeleteBy({ id: mockUploadId })).rejects.toThrow(NotFoundException)
    })
  })

  describe('exists', () => {
    it('should return true when upload exists', async () => {
      mockRepository.existsBy.mockResolvedValue(true)

      const result = await service.exists({ id: mockUploadId })

      expect(mockRepository.existsBy).toHaveBeenCalledWith({ id: mockUploadId })
      expect(result).toBe(true)
    })

    it('should return false when upload does not exist', async () => {
      mockRepository.existsBy.mockResolvedValue(false)

      const result = await service.exists({ id: mockUploadId })

      expect(result).toBe(false)
    })
  })

  describe('findMany', () => {
    it('should find multiple uploads successfully', async () => {
      const uploads = [mockUploadEntity]
      mockRepository.find.mockResolvedValue(uploads)

      const result = await service.findMany({ status: UploadStatus.VALIDATED })

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: UploadStatus.VALIDATED },
        relations: [],
      })
      expect(result).toEqual(uploads)
    })
  })

  describe('count', () => {
    it('should count uploads successfully', async () => {
      mockRepository.count.mockResolvedValue(5)

      const result = await service.count({ status: UploadStatus.VALIDATED })

      expect(mockRepository.count).toHaveBeenCalledWith({
        where: { status: UploadStatus.VALIDATED },
      })
      expect(result).toBe(5)
    })
  })
})

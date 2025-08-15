import { Pagination } from '@common/dtos/pagination.dto'
import { ProgramLevel, ProgramStatus } from '@common/enums'
import { StorageService } from '@common/services/storage/storage.service'
import { SessionMaterialRepository } from '@modules/session-materials/repositories/session-material.repository'
import { SessionRepository } from '@modules/sessions/repositories/session.repository'
import { TagRepository } from '@modules/tags/repositories/tag.repository'
import { UploadRepository } from '@modules/uploads/repositories/upload.repository'
import { UnifiedUploadService } from '@modules/uploads/services/unified-upload.service'
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { CreateProgramDto, UpdateProgramDto } from '../dtos'
import { ProgramEntity } from '../entities/program.entity'
import { ProgramRepository } from '../repositories/program.repository'
import { ProgramService } from '../services/program.service'

describe('ProgramService', () => {
  let service: ProgramService
  let mockProgramRepository: any
  let mockTagRepository: any
  let mockSessionRepository: any
  let mockSessionMaterialRepository: any
  let mockUploadRepository: any
  let mockUnifiedUploadService: any
  let mockStorageService: any

  const mockProgramId = uuidv7()
  const mockTagId = uuidv7()
  const mockSessionId = uuidv7()

  const mockProgramEntity: ProgramEntity = {
    id: mockProgramId,
    title: 'Test Program',
    description: 'Test program description',
    what_course_about: 'Test course about',
    software: 'blender',
    level: ProgramLevel.BEGINNER,
    course_card_photo: 'https://example.com/card.jpg',
    course_details_gif: 'https://example.com/details.gif',
    preview_video: 'https://example.com/video.mp4',
    price: 299.99,
    status: ProgramStatus.INCOMPLETE,
    tags: [],
    sessions: [],
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  const mockTag = {
    id: mockTagId,
    name: 'Test Tag',
  }

  const mockSession = {
    id: mockSessionId,
    title: 'Test Session',
    program: mockProgramEntity,
    session_material: { id: uuidv7() },
  }

  beforeEach(async () => {
    mockProgramRepository = {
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
      target: ProgramEntity,
      manager: { count: jest.fn() },
    }

    mockTagRepository = {
      findBy: jest.fn(),
      find: jest.fn(),
    }

    mockSessionRepository = {
      find: jest.fn(),
    }

    mockSessionMaterialRepository = {
      find: jest.fn(),
    }

    mockUploadRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
    }

    mockUnifiedUploadService = {
      deleteFilesByEntityId: jest.fn(),
      cleanupUploadsForDeletedEntity: jest.fn(),
    }

    mockStorageService = {
      deleteFile: jest.fn(),
      generateSignedUrl: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProgramService,
        {
          provide: ProgramRepository,
          useValue: mockProgramRepository,
        },
        {
          provide: TagRepository,
          useValue: mockTagRepository,
        },
        {
          provide: SessionRepository,
          useValue: mockSessionRepository,
        },
        {
          provide: SessionMaterialRepository,
          useValue: mockSessionMaterialRepository,
        },
        {
          provide: UploadRepository,
          useValue: mockUploadRepository,
        },
        {
          provide: UnifiedUploadService,
          useValue: mockUnifiedUploadService,
        },
        {
          provide: StorageService,
          useValue: mockStorageService,
        },
      ],
    }).compile()

    service = module.get<ProgramService>(ProgramService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('findOneBy', () => {
    it('should find program by condition successfully', async () => {
      mockProgramRepository.findOne.mockResolvedValue(mockProgramEntity)

      const result = await service.findOneBy({ id: mockProgramId })

      expect(mockProgramRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockProgramId },
        relations: ['tags', 'sessions', 'sessions.session_material'],
        order: {
          sessions: {
            session_number: 'ASC',
          },
        },
      })
      expect(result).toEqual(mockProgramEntity)
    })

    it('should throw NotFoundException when program not found', async () => {
      mockProgramRepository.findOne.mockResolvedValue(null)

      await expect(service.findOneBy({ id: mockProgramId })).rejects.toThrow(NotFoundException)
    })
  })

  describe('createProgram', () => {
    it('should create program successfully', async () => {
      const createDto: CreateProgramDto = {
        title: 'New Program',
        description: 'New program description',
      }

      // Mock sequence: validateUniqueTitle, updateProgramStatus findOneBy, final findOneBy
      mockProgramRepository.findOne
        .mockResolvedValueOnce(null) // validateUniqueTitle - no existing program
        .mockResolvedValueOnce(mockProgramEntity) // updateProgramStatus internal findOneBy call
        .mockResolvedValueOnce(mockProgramEntity) // final findOneBy call
      mockProgramRepository.create.mockReturnValue(mockProgramEntity)
      mockProgramRepository.save.mockResolvedValue(mockProgramEntity)

      const result = await service.createProgram(createDto)

      expect(mockProgramRepository.findOne).toHaveBeenCalledWith({
        where: { title: createDto.title },
      })
      expect(mockProgramRepository.create).toHaveBeenCalledWith({
        ...createDto,
        status: ProgramStatus.INCOMPLETE,
      })
      expect(result).toEqual(mockProgramEntity)
    })

    it('should throw ConflictException when program with same title exists', async () => {
      const createDto: CreateProgramDto = {
        title: 'Existing Program',
        description: 'Description',
      }

      mockProgramRepository.findOne.mockResolvedValue(mockProgramEntity) // Existing program found

      await expect(service.createProgram(createDto)).rejects.toThrow(ConflictException)
      expect(mockProgramRepository.findOne).toHaveBeenCalledWith({
        where: { title: createDto.title },
      })
    })
  })

  describe('updateProgram', () => {
    it('should update program successfully', async () => {
      const updateDto: UpdateProgramDto = {
        title: 'Updated Program',
        description: 'Updated description',
        software: 'MAYA',
      }

      const updatedProgram = { ...mockProgramEntity, ...updateDto, software: 'maya' }

      // Mock sequence: initial findOneBy, validateUniqueTitle, updateProgramStatus findOneBy, final findOneBy
      mockProgramRepository.findOne
        .mockResolvedValueOnce(mockProgramEntity) // initial findOneBy call
        .mockResolvedValueOnce(null) // validateUniqueTitle - no existing program with new title
        .mockResolvedValueOnce(updatedProgram) // updateProgramStatus internal findOneBy call
        .mockResolvedValueOnce(updatedProgram) // final findOneBy call
      mockProgramRepository.save.mockResolvedValue(updatedProgram)

      const result = await service.updateProgram(mockProgramId, updateDto)

      expect(mockProgramRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockProgramId },
        relations: ['tags', 'sessions', 'sessions.session_material'],
        order: {
          sessions: {
            session_number: 'ASC',
          },
        },
      })
      expect(mockProgramRepository.findOne).toHaveBeenCalledWith({
        where: { title: updateDto.title },
      })
      expect(mockProgramRepository.save).toHaveBeenCalled()
      expect(result.software).toBe('maya') // Should be lowercase
    })

    it('should throw ConflictException when updating to existing title', async () => {
      const updateDto: UpdateProgramDto = {
        title: 'Existing Program',
      }

      const existingProgram = { ...mockProgramEntity, title: 'Different Title' }

      mockProgramRepository.findOne.mockResolvedValue(mockProgramEntity)
      mockProgramRepository.findOne.mockResolvedValue(existingProgram) // Program with same title exists

      await expect(service.updateProgram(mockProgramId, updateDto)).rejects.toThrow(
        ConflictException,
      )
    })

    it('should validate required fields not removed for complete program', async () => {
      const updateDto: UpdateProgramDto = {
        title: '', // Removing required field
      }

      const completeProgram = { ...mockProgramEntity, status: ProgramStatus.COMPLETE }

      mockProgramRepository.findOne.mockResolvedValueOnce(completeProgram) // Only initial findOneBy call

      await expect(service.updateProgram(mockProgramId, updateDto)).rejects.toThrow(
        BadRequestException,
      )
    })
  })

  describe('finalizeProgram', () => {
    it('should finalize complete program successfully', async () => {
      const completeProgram = { ...mockProgramEntity, status: ProgramStatus.COMPLETE }

      mockProgramRepository.findOneBy.mockResolvedValue(mockProgramEntity)
      mockProgramRepository.findOne.mockResolvedValue(mockProgramEntity)
      mockSessionRepository.find.mockResolvedValue([mockSession])
      mockProgramRepository.save.mockResolvedValue(completeProgram)

      const result = await service.finalizeProgram(mockProgramId)

      expect(mockProgramRepository.save).toHaveBeenCalledWith({
        ...mockProgramEntity,
        status: ProgramStatus.COMPLETE,
      })
      expect(result).toEqual(completeProgram)
    })

    it('should throw BadRequestException when program is incomplete', async () => {
      const incompleteProgram = { ...mockProgramEntity, title: null }

      mockProgramRepository.findOneBy.mockResolvedValue(incompleteProgram)
      mockProgramRepository.findOne.mockResolvedValue(incompleteProgram)
      mockSessionRepository.find.mockResolvedValue([])

      await expect(service.finalizeProgram(mockProgramId)).rejects.toThrow(BadRequestException)
    })
  })

  describe('findProgramWithSessions', () => {
    it('should find program with sessions successfully', async () => {
      const programWithSessions = {
        ...mockProgramEntity,
        sessions: [mockSession],
        tags: [mockTag],
      }

      mockProgramRepository.findOne.mockResolvedValue(programWithSessions)

      const result = await service.findProgramWithSessions(mockProgramId)

      expect(mockProgramRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockProgramId },
        relations: ['tags', 'sessions', 'sessions.session_material'],
        order: {
          sessions: {
            session_number: 'ASC',
          },
        },
      })
      expect(result).toBeDefined()
      expect(result.id).toBe(mockProgramId)
    })

    it('should throw NotFoundException when program not found', async () => {
      mockProgramRepository.findOne.mockResolvedValue(null)

      await expect(service.findProgramWithSessions(mockProgramId)).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('findProgramsByLevel', () => {
    it('should find programs by level successfully', async () => {
      const programs = [mockProgramEntity]

      mockProgramRepository.find.mockResolvedValue(programs)

      const result = await service.findProgramsByLevel(ProgramLevel.BEGINNER)

      expect(mockProgramRepository.find).toHaveBeenCalledWith({
        where: { level: ProgramLevel.BEGINNER },
        relations: ['tags', 'sessions'],
        order: {
          created_at: 'DESC',
          sessions: {
            session_number: 'ASC',
          },
        },
      })
      expect(result).toEqual(programs)
    })
  })

  describe('getAllProgramFileInfo', () => {
    it('should get all program file info successfully', async () => {
      const mockUploads = [
        { id: uuidv7(), file_name: 'test1.jpg', file_url: 'https://example.com/test1.jpg' },
        { id: uuidv7(), file_name: 'test2.jpg', file_url: 'https://example.com/test2.jpg' },
      ]

      const programWithSessions = {
        ...mockProgramEntity,
        sessions: [mockSession],
      }

      mockProgramRepository.findOne.mockResolvedValue(programWithSessions)
      mockUploadRepository.find.mockResolvedValue(mockUploads)

      const result = await service.getAllProgramFileInfo(mockProgramId)

      expect(result).toBeDefined()
      expect(result.courseCardPhoto).toBeDefined()
      expect(result.courseDetailsGif).toBeDefined()
    })

    it('should throw NotFoundException when program not found', async () => {
      mockProgramRepository.findOne.mockResolvedValue(null)

      await expect(service.getAllProgramFileInfo(mockProgramId)).rejects.toThrow(NotFoundException)
    })
  })

  describe('softDeleteBy', () => {
    it('should soft delete program and associated files successfully', async () => {
      mockProgramRepository.find.mockResolvedValue([mockProgramEntity])
      mockUnifiedUploadService.cleanupUploadsForDeletedEntity = jest
        .fn()
        .mockResolvedValue(undefined)
      mockProgramRepository.softDelete.mockResolvedValue({ affected: 1 })
      // No scheduled programs associated
      mockProgramRepository.manager.count.mockResolvedValue(0)

      const result = await service.softDeleteBy({ id: mockProgramId })

      expect(mockProgramRepository.find).toHaveBeenCalledWith({ where: { id: mockProgramId } })
      expect(mockUnifiedUploadService.cleanupUploadsForDeletedEntity).toHaveBeenCalledWith(
        'program',
        mockProgramId,
      )
      expect(mockProgramRepository.manager.count).toHaveBeenCalled()
      expect(result.affected).toBe(1)
    })

    it('should return affected 0 when no program to delete', async () => {
      mockProgramRepository.find.mockResolvedValue([])
      mockProgramRepository.manager.count.mockResolvedValue(0)

      const result = await service.softDeleteBy({ id: mockProgramId })

      expect(result.affected).toBe(0)
    })
  })

  describe('findAllWithPagination', () => {
    it('should return paginated programs successfully', async () => {
      const mockPagination: Pagination = {
        page: 1,
        limit: 10,
        skip: 0,
        sortKey: 'created_at',
        sortAsc: 'DESC',
      }

      const mockPaginatedData = {
        items: [mockProgramEntity],
        totalCount: 1,
      }

      mockProgramRepository.findAllWithPagination.mockResolvedValue(mockPaginatedData)

      const result = await service.findAllWithPagination({}, [], mockPagination)

      expect(mockProgramRepository.findAllWithPagination).toHaveBeenCalledWith(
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
        items: [mockProgramEntity],
      })
    })
  })

  describe('create', () => {
    it('should create program entity successfully', async () => {
      const createData = {
        title: 'New Program',
        description: 'Description',
        software: 'blender',
        level: ProgramLevel.BEGINNER,
        price: 199.99,
      }

      mockProgramRepository.create.mockReturnValue(mockProgramEntity)
      mockProgramRepository.save.mockResolvedValue(mockProgramEntity)

      const result = await service.create(createData)

      expect(mockProgramRepository.create).toHaveBeenCalledWith(createData)
      expect(mockProgramRepository.save).toHaveBeenCalledWith(mockProgramEntity)
      expect(result).toEqual(mockProgramEntity)
    })
  })

  describe('updateBy', () => {
    it('should update program successfully', async () => {
      const updateData = { title: 'Updated Program' }
      const updatedEntity = { ...mockProgramEntity, title: 'Updated Program' }

      mockProgramRepository.updateBy.mockResolvedValue({
        updateResult: { affected: 1 },
        updatedEntity,
      })

      const result = await service.updateBy({ id: mockProgramId }, updateData)

      expect(mockProgramRepository.updateBy).toHaveBeenCalledWith({ id: mockProgramId }, updateData)
      expect(result).toEqual(updatedEntity)
    })
  })

  describe('exists', () => {
    it('should return true when program exists', async () => {
      mockProgramRepository.existsBy.mockResolvedValue(true)

      const result = await service.exists({ id: mockProgramId })

      expect(mockProgramRepository.existsBy).toHaveBeenCalledWith({ id: mockProgramId })
      expect(result).toBe(true)
    })

    it('should return false when program does not exist', async () => {
      mockProgramRepository.existsBy.mockResolvedValue(false)

      const result = await service.exists({ id: mockProgramId })

      expect(result).toBe(false)
    })
  })
})

import { Pagination } from '@common/dtos/pagination.dto'
import { AnnouncementVisibility } from '@common/enums'
import { ScheduledProgramRepository } from '@modules/scheduled-programs/repositories/scheduled-program.repository'
import { ConflictException, NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { Like } from 'typeorm'
import { v7 as uuidv7 } from 'uuid'
import { AnnouncementFilterDto, CreateAnnouncementDto, UpdateAnnouncementDto } from '../dtos'
import { AnnouncementEntity } from '../entities/announcement.entity'
import { AnnouncementRepository } from '../repositories/announcement.repository'
import { AnnouncementService } from '../services/announcement.service'

describe('AnnouncementService', () => {
  let service: AnnouncementService
  let mockAnnouncementRepository: any
  let mockScheduledProgramRepository: any

  const mockAnnouncementId = uuidv7()
  const mockScheduledProgramId = uuidv7()

  const mockScheduledProgram = {
    id: mockScheduledProgramId,
    title: 'Test Program',
  }

  const mockAnnouncementEntity: AnnouncementEntity = {
    id: mockAnnouncementId,
    title: 'Test Announcement',
    message: 'Test announcement message',
    visibility: AnnouncementVisibility.PUBLIC,
    scheduled_program_id: mockScheduledProgramId,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
    scheduled_program: mockScheduledProgram as any,
  }

  beforeEach(async () => {
    mockAnnouncementRepository = {
      findOneBy: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      findAllWithPagination: jest.fn(),
      updateBy: jest.fn(),
      softDelete: jest.fn(),
      restore: jest.fn(),
      existsBy: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      target: AnnouncementEntity,
    }

    mockScheduledProgramRepository = {
      findOneBy: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnnouncementService,
        {
          provide: AnnouncementRepository,
          useValue: mockAnnouncementRepository,
        },
        {
          provide: ScheduledProgramRepository,
          useValue: mockScheduledProgramRepository,
        },
      ],
    }).compile()

    service = module.get<AnnouncementService>(AnnouncementService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('createAnnouncement', () => {
    it('should create announcement successfully', async () => {
      const createDto: CreateAnnouncementDto = {
        title: 'New Announcement',
        message: 'New announcement message',
        visibility: AnnouncementVisibility.PUBLIC,
        scheduled_program_id: mockScheduledProgramId,
        is_active: true,
      }

      mockScheduledProgramRepository.findOneBy.mockResolvedValue(mockScheduledProgram)
      mockAnnouncementRepository.findOneBy.mockResolvedValue(null) // No existing announcement
      mockAnnouncementRepository.create.mockReturnValue(mockAnnouncementEntity)
      mockAnnouncementRepository.save.mockResolvedValue(mockAnnouncementEntity)

      const result = await service.createAnnouncement(createDto)

      expect(mockScheduledProgramRepository.findOneBy).toHaveBeenCalledWith({
        id: mockScheduledProgramId,
      })
      expect(mockAnnouncementRepository.findOneBy).toHaveBeenCalledWith({
        scheduled_program_id: mockScheduledProgramId,
      })
      expect(mockAnnouncementRepository.create).toHaveBeenCalledWith({
        ...createDto,
        is_active: true,
      })
      expect(result).toEqual(mockAnnouncementEntity)
    })

    it('should throw NotFoundException when scheduled program does not exist', async () => {
      const createDto: CreateAnnouncementDto = {
        title: 'New Announcement',
        message: 'New announcement message',
        visibility: AnnouncementVisibility.PUBLIC,
        scheduled_program_id: mockScheduledProgramId,
      }

      mockScheduledProgramRepository.findOneBy.mockResolvedValue(null)

      await expect(service.createAnnouncement(createDto)).rejects.toThrow(
        new NotFoundException(`Scheduled program with ID ${mockScheduledProgramId} not found`),
      )
    })

    it('should throw ConflictException when announcement already exists for scheduled program', async () => {
      const createDto: CreateAnnouncementDto = {
        title: 'New Announcement',
        message: 'New announcement message',
        visibility: AnnouncementVisibility.PUBLIC,
        scheduled_program_id: mockScheduledProgramId,
      }

      mockScheduledProgramRepository.findOneBy.mockResolvedValue(mockScheduledProgram)
      mockAnnouncementRepository.findOneBy.mockResolvedValue(mockAnnouncementEntity)

      await expect(service.createAnnouncement(createDto)).rejects.toThrow(
        new ConflictException(
          `An announcement already exists for scheduled program ${mockScheduledProgramId}`,
        ),
      )
    })

    it('should set is_active to true by default when not provided', async () => {
      const createDto: CreateAnnouncementDto = {
        title: 'New Announcement',
        message: 'New announcement message',
        visibility: AnnouncementVisibility.PUBLIC,
        scheduled_program_id: mockScheduledProgramId,
      }

      mockScheduledProgramRepository.findOneBy.mockResolvedValue(mockScheduledProgram)
      mockAnnouncementRepository.findOneBy.mockResolvedValue(null)
      mockAnnouncementRepository.create.mockReturnValue(mockAnnouncementEntity)
      mockAnnouncementRepository.save.mockResolvedValue(mockAnnouncementEntity)

      await service.createAnnouncement(createDto)

      expect(mockAnnouncementRepository.create).toHaveBeenCalledWith({
        ...createDto,
        is_active: true,
      })
    })
  })

  describe('updateAnnouncement', () => {
    it('should update announcement successfully', async () => {
      const updateDto: UpdateAnnouncementDto = {
        title: 'Updated Announcement',
        message: 'Updated message',
      }

      const updatedAnnouncement = { ...mockAnnouncementEntity, ...updateDto }

      mockAnnouncementRepository.findOneBy.mockResolvedValue(mockAnnouncementEntity)
      mockAnnouncementRepository.save.mockResolvedValue(updatedAnnouncement)

      const result = await service.updateAnnouncement(mockAnnouncementId, updateDto)

      expect(mockAnnouncementRepository.findOneBy).toHaveBeenCalledWith({ id: mockAnnouncementId })
      expect(mockAnnouncementRepository.save).toHaveBeenCalledWith({
        ...mockAnnouncementEntity,
        ...updateDto,
      })
      expect(result).toEqual(updatedAnnouncement)
    })
  })

  describe('findFilteredAnnouncements', () => {
    it('should return filtered announcements with pagination', async () => {
      const filter = new AnnouncementFilterDto({})
      filter.toWhereClause = jest.fn().mockReturnValue({ is_active: true })

      const pagination: Pagination = {
        page: 1,
        limit: 10,
        skip: 0,
        sortKey: 'created_at',
        sortAsc: 'DESC',
      }

      mockAnnouncementRepository.findAllWithPagination.mockResolvedValue({
        items: [mockAnnouncementEntity],
        totalCount: 1,
      })

      const result = await service.findFilteredAnnouncements(filter, pagination)

      expect(filter.toWhereClause).toHaveBeenCalled()
      expect(mockAnnouncementRepository.findAllWithPagination).toHaveBeenCalledWith(
        { is_active: true },
        ['scheduled_program'],
        0,
        10,
        'created_at',
        'DESC',
        undefined,
      )
      expect(result).toEqual({
        totalCount: 1,
        pages: 1,
        items: [mockAnnouncementEntity],
      })
    })
  })

  describe('findAnnouncementsByVisibility', () => {
    it('should find announcements by visibility', async () => {
      const visibility = AnnouncementVisibility.PUBLIC

      mockAnnouncementRepository.find.mockResolvedValue([mockAnnouncementEntity])

      const result = await service.findAnnouncementsByVisibility(visibility)

      expect(mockAnnouncementRepository.find).toHaveBeenCalledWith({
        where: { visibility },
        relations: ['scheduled_program'],
      })
      expect(result).toEqual([mockAnnouncementEntity])
    })
  })

  describe('findActiveAnnouncements', () => {
    it('should find active announcements', async () => {
      mockAnnouncementRepository.find.mockResolvedValue([mockAnnouncementEntity])

      const result = await service.findActiveAnnouncements()

      expect(mockAnnouncementRepository.find).toHaveBeenCalledWith({
        where: { is_active: true },
        relations: ['scheduled_program'],
      })
      expect(result).toEqual([mockAnnouncementEntity])
    })
  })

  describe('findPublicActiveAnnouncements', () => {
    it('should find public active announcements', async () => {
      mockAnnouncementRepository.find.mockResolvedValue([mockAnnouncementEntity])

      const result = await service.findPublicActiveAnnouncements()

      expect(mockAnnouncementRepository.find).toHaveBeenCalledWith({
        where: { visibility: AnnouncementVisibility.PUBLIC, is_active: true },
        relations: ['scheduled_program'],
      })
      expect(result).toEqual([mockAnnouncementEntity])
    })
  })

  describe('findAnnouncementsByScheduledProgram', () => {
    it('should find announcement by scheduled program', async () => {
      mockScheduledProgramRepository.findOneBy.mockResolvedValue(mockScheduledProgram)
      mockAnnouncementRepository.findOne.mockResolvedValue(mockAnnouncementEntity)

      const result = await service.findAnnouncementsByScheduledProgram(mockScheduledProgramId)

      expect(mockScheduledProgramRepository.findOneBy).toHaveBeenCalledWith({
        id: mockScheduledProgramId,
      })
      expect(mockAnnouncementRepository.findOne).toHaveBeenCalledWith({
        where: { scheduled_program_id: mockScheduledProgramId },
        relations: ['scheduled_program'],
      })
      expect(result).toEqual(mockAnnouncementEntity)
    })

    it('should throw NotFoundException when scheduled program does not exist', async () => {
      mockScheduledProgramRepository.findOneBy.mockResolvedValue(null)

      await expect(
        service.findAnnouncementsByScheduledProgram(mockScheduledProgramId),
      ).rejects.toThrow(
        new NotFoundException(`Scheduled program with ID ${mockScheduledProgramId} not found`),
      )
    })
  })

  describe('deactivateAnnouncement', () => {
    it('should deactivate announcement successfully', async () => {
      const deactivatedAnnouncement = { ...mockAnnouncementEntity, is_active: false }

      mockAnnouncementRepository.findOneBy.mockResolvedValue(mockAnnouncementEntity)
      mockAnnouncementRepository.save.mockResolvedValue(deactivatedAnnouncement)

      const result = await service.deactivateAnnouncement(mockAnnouncementId)

      expect(mockAnnouncementRepository.findOneBy).toHaveBeenCalledWith({ id: mockAnnouncementId })
      expect(mockAnnouncementRepository.save).toHaveBeenCalledWith({
        ...mockAnnouncementEntity,
        is_active: false,
      })
      expect(result).toEqual(deactivatedAnnouncement)
    })
  })

  describe('activateAnnouncement', () => {
    it('should activate announcement successfully', async () => {
      const inactiveAnnouncement = { ...mockAnnouncementEntity, is_active: false }
      const activatedAnnouncement = { ...mockAnnouncementEntity, is_active: true }

      mockAnnouncementRepository.findOneBy.mockResolvedValue(inactiveAnnouncement)
      mockAnnouncementRepository.save.mockResolvedValue(activatedAnnouncement)

      const result = await service.activateAnnouncement(mockAnnouncementId)

      expect(mockAnnouncementRepository.findOneBy).toHaveBeenCalledWith({ id: mockAnnouncementId })
      expect(mockAnnouncementRepository.save).toHaveBeenCalledWith({
        ...inactiveAnnouncement,
        is_active: true,
      })
      expect(result).toEqual(activatedAnnouncement)
    })
  })

  describe('findAnnouncementsByTitleSearch', () => {
    it('should find announcements by title search', async () => {
      const title = 'Test'

      mockAnnouncementRepository.find.mockResolvedValue([mockAnnouncementEntity])

      const result = await service.findAnnouncementsByTitleSearch(title)

      expect(mockAnnouncementRepository.find).toHaveBeenCalledWith({
        where: { title: Like(`%${title}%`) },
        relations: ['scheduled_program'],
      })
      expect(result).toEqual([mockAnnouncementEntity])
    })
  })

  describe('findAnnouncementsByMessageSearch', () => {
    it('should find announcements by message search', async () => {
      const message = 'Test'

      mockAnnouncementRepository.find.mockResolvedValue([mockAnnouncementEntity])

      const result = await service.findAnnouncementsByMessageSearch(message)

      expect(mockAnnouncementRepository.find).toHaveBeenCalledWith({
        where: { message: Like(`%${message}%`) },
        relations: ['scheduled_program'],
      })
      expect(result).toEqual([mockAnnouncementEntity])
    })
  })
})

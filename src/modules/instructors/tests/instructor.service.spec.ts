import { Pagination } from '@common/dtos/pagination.dto'
import { ConflictException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { Like } from 'typeorm'
import { v7 as uuidv7 } from 'uuid'
import { CreateInstructorDto, InstructorFilterDto, UpdateInstructorDto } from '../dtos'
import { InstructorEntity } from '../entities/instructor.entity'
import { InstructorRepository } from '../repositories/instructor.repository'
import { InstructorService } from '../services/instructor.service'

describe('InstructorService', () => {
  let service: InstructorService
  let mockInstructorRepository: any

  const mockInstructorId = uuidv7()

  const mockInstructorEntity: InstructorEntity = {
    id: mockInstructorId,
    name: 'John Doe',
    email: 'john.doe@test.com',
    bio: 'Test instructor bio',
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    mockInstructorRepository = {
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
      target: InstructorEntity,
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InstructorService,
        {
          provide: InstructorRepository,
          useValue: mockInstructorRepository,
        },
      ],
    }).compile()

    service = module.get<InstructorService>(InstructorService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('createInstructor', () => {
    it('should create instructor successfully', async () => {
      const createDto: CreateInstructorDto = {
        name: 'Jane Smith',
        email: 'jane.smith@test.com',
        bio: 'New instructor bio',
      }

      mockInstructorRepository.findOneBy.mockResolvedValue(null) // Email not exists
      mockInstructorRepository.create.mockReturnValue(mockInstructorEntity)
      mockInstructorRepository.save.mockResolvedValue(mockInstructorEntity)

      const result = await service.createInstructor(createDto)

      expect(mockInstructorRepository.findOneBy).toHaveBeenCalledWith({ email: createDto.email })
      expect(mockInstructorRepository.create).toHaveBeenCalledWith(createDto)
      expect(result).toEqual(mockInstructorEntity)
    })

    it('should throw ConflictException when email already exists', async () => {
      const createDto: CreateInstructorDto = {
        name: 'Jane Smith',
        email: 'existing@test.com',
        bio: 'New instructor bio',
      }

      mockInstructorRepository.findOneBy.mockResolvedValue(mockInstructorEntity)

      await expect(service.createInstructor(createDto)).rejects.toThrow(
        new ConflictException(`Instructor with email '${createDto.email}' already exists`),
      )
    })
  })

  describe('updateInstructor', () => {
    it('should update instructor successfully', async () => {
      const updateDto: UpdateInstructorDto = {
        name: 'Updated Name',
        bio: 'Updated bio',
      }

      const updatedInstructor = { ...mockInstructorEntity, ...updateDto }

      mockInstructorRepository.findOneBy.mockResolvedValue(mockInstructorEntity)
      mockInstructorRepository.save.mockResolvedValue(updatedInstructor)

      const result = await service.updateInstructor(mockInstructorId, updateDto)

      expect(mockInstructorRepository.findOneBy).toHaveBeenCalledWith({ id: mockInstructorId })
      expect(mockInstructorRepository.save).toHaveBeenCalledWith({
        ...mockInstructorEntity,
        ...updateDto,
      })
      expect(result).toEqual(updatedInstructor)
    })

    it('should update instructor with new email successfully', async () => {
      const updateDto: UpdateInstructorDto = {
        email: 'newemail@test.com',
      }

      const updatedInstructor = { ...mockInstructorEntity, ...updateDto }

      mockInstructorRepository.findOneBy
        .mockResolvedValueOnce(mockInstructorEntity) // findOneBy for id
        .mockResolvedValueOnce(null) // findOneBy for email validation

      mockInstructorRepository.save.mockResolvedValue(updatedInstructor)

      const result = await service.updateInstructor(mockInstructorId, updateDto)

      expect(mockInstructorRepository.findOneBy).toHaveBeenCalledWith({ id: mockInstructorId })
      expect(mockInstructorRepository.findOneBy).toHaveBeenCalledWith({ email: updateDto.email })
      expect(result).toEqual(updatedInstructor)
    })

    it('should throw ConflictException when updating to existing email', async () => {
      const updateDto: UpdateInstructorDto = {
        email: 'existing@test.com',
      }

      const anotherInstructor = { ...mockInstructorEntity, email: 'existing@test.com' }

      mockInstructorRepository.findOneBy
        .mockResolvedValueOnce(mockInstructorEntity) // findOneBy for id
        .mockResolvedValueOnce(anotherInstructor) // findOneBy for email validation

      await expect(service.updateInstructor(mockInstructorId, updateDto)).rejects.toThrow(
        new ConflictException(`Instructor with email '${updateDto.email}' already exists`),
      )
    })

    it('should not validate email when updating with same email', async () => {
      const updateDto: UpdateInstructorDto = {
        email: mockInstructorEntity.email, // Same email
        name: 'Updated Name',
      }

      const updatedInstructor = { ...mockInstructorEntity, ...updateDto }

      mockInstructorRepository.findOneBy.mockResolvedValue(mockInstructorEntity)
      mockInstructorRepository.save.mockResolvedValue(updatedInstructor)

      const result = await service.updateInstructor(mockInstructorId, updateDto)

      expect(mockInstructorRepository.findOneBy).toHaveBeenCalledTimes(1) // Only called once for id lookup
      expect(result).toEqual(updatedInstructor)
    })
  })

  describe('findFilteredInstructors', () => {
    it('should return filtered instructors with pagination', async () => {
      const filter = new InstructorFilterDto({})
      filter.toWhereClause = jest.fn().mockReturnValue({ name: 'John' })

      const pagination: Pagination = {
        page: 1,
        limit: 10,
        skip: 0,
        sortKey: 'created_at',
        sortAsc: 'DESC',
      }

      mockInstructorRepository.findAllWithPagination.mockResolvedValue({
        items: [mockInstructorEntity],
        totalCount: 1,
      })

      const result = await service.findFilteredInstructors(filter, pagination)

      expect(filter.toWhereClause).toHaveBeenCalled()
      expect(mockInstructorRepository.findAllWithPagination).toHaveBeenCalledWith(
        { name: 'John' },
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
        items: [mockInstructorEntity],
      })
    })
  })

  describe('findInstructorsByName', () => {
    it('should find instructors by name pattern', async () => {
      const name = 'John'

      mockInstructorRepository.find.mockResolvedValue([mockInstructorEntity])

      const result = await service.findInstructorsByName(name)

      expect(mockInstructorRepository.find).toHaveBeenCalledWith({
        where: { name: Like(`%${name}%`) },
        relations: [],
      })
      expect(result).toEqual([mockInstructorEntity])
    })
  })

  describe('findInstructorsByEmail', () => {
    it('should find instructors by email pattern', async () => {
      const email = 'john'

      mockInstructorRepository.find.mockResolvedValue([mockInstructorEntity])

      const result = await service.findInstructorsByEmail(email)

      expect(mockInstructorRepository.find).toHaveBeenCalledWith({
        where: { email: Like(`%${email}%`) },
        relations: [],
      })
      expect(result).toEqual([mockInstructorEntity])
    })
  })

  describe('findInstructorByEmail', () => {
    it('should find instructor by exact email', async () => {
      const email = 'john.doe@test.com'

      mockInstructorRepository.findOneBy.mockResolvedValue(mockInstructorEntity)

      const result = await service.findInstructorByEmail(email)

      expect(mockInstructorRepository.findOneBy).toHaveBeenCalledWith({ email })
      expect(result).toEqual(mockInstructorEntity)
    })

    it('should return null when instructor not found by email', async () => {
      const email = 'nonexistent@test.com'

      mockInstructorRepository.findOneBy.mockResolvedValue(null)

      const result = await service.findInstructorByEmail(email)

      expect(mockInstructorRepository.findOneBy).toHaveBeenCalledWith({ email })
      expect(result).toBeNull()
    })
  })
})

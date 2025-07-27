import { Pagination } from '@common/dtos/pagination.dto'
import { Role } from '@common/enums'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { AdminEntity } from '../entities/admin.entity'
import { AdminRepo } from '../repositories/admin.repo'
import { AdminService } from '../services/admin.service'

describe('AdminService', () => {
  let service: AdminService
  let mockRepository: any

  const mockAdminId = uuidv7()

  const mockAdminEntity: AdminEntity = {
    id: mockAdminId,
    email: 'admin@test.com',
    password: 'hashedPassword',
    fullName: 'Test Admin',
    reset_pass_token: null,
    reset_pass_expires: null,
    role: Role.ADMIN,
    refreshTokens: [],
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    mockRepository = {
      findOneBy: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
      find: jest.fn(),
      findBy: jest.fn(),
      findAllWithPagination: jest.fn(),
      updateBy: jest.fn(),
      softDelete: jest.fn(),
      restore: jest.fn(),
      existsBy: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      target: AdminEntity,
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        {
          provide: AdminRepo,
          useValue: mockRepository,
        },
      ],
    }).compile()

    service = module.get<AdminService>(AdminService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('findOneWithoutThrowingError', () => {
    it('should find admin by condition without throwing error', async () => {
      mockRepository.findOneBy.mockResolvedValue(mockAdminEntity)

      const result = await service.findOneWithoutThrowingError({ email: 'admin@test.com' })

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ email: 'admin@test.com' })
      expect(result).toEqual(mockAdminEntity)
    })

    it('should return null when admin not found without throwing error', async () => {
      mockRepository.findOneBy.mockResolvedValue(null)

      const result = await service.findOneWithoutThrowingError({ email: 'nonexistent@test.com' })

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ email: 'nonexistent@test.com' })
      expect(result).toBeNull()
    })
  })

  describe('findAllWithPagination', () => {
    it('should return paginated admins successfully', async () => {
      const mockPagination: Pagination = {
        page: 1,
        limit: 10,
        skip: 0,
        sortKey: 'created_at',
        sortAsc: 'DESC',
      }

      const mockPaginatedData = {
        items: [mockAdminEntity],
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
        items: [mockAdminEntity],
      })
    })
  })

  describe('findOneBy', () => {
    it('should find admin by condition successfully', async () => {
      mockRepository.findOneBy.mockResolvedValue(mockAdminEntity)

      const result = await service.findOneBy({ id: mockAdminId })

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ id: mockAdminId })
      expect(result).toEqual(mockAdminEntity)
    })

    it('should throw not found exception when admin not found', async () => {
      mockRepository.findOneBy.mockResolvedValue(null)

      await expect(service.findOneBy({ id: mockAdminId })).rejects.toThrow()
    })
  })

  describe('create', () => {
    it('should create admin successfully', async () => {
      const createDto = {
        email: 'new@test.com',
        password: 'hashedPassword',
        fullName: 'New Admin',
        role: Role.ADMIN,
      }

      mockRepository.create.mockReturnValue(mockAdminEntity)
      mockRepository.save.mockResolvedValue(mockAdminEntity)

      const result = await service.create(createDto)

      expect(mockRepository.create).toHaveBeenCalledWith(createDto)
      expect(mockRepository.save).toHaveBeenCalledWith(mockAdminEntity)
      expect(result).toEqual(mockAdminEntity)
    })

    it('should throw business rule exception when creation fails', async () => {
      const createDto = {
        email: 'new@test.com',
        password: 'hashedPassword',
        fullName: 'New Admin',
        role: Role.ADMIN,
      }

      mockRepository.create.mockReturnValue(mockAdminEntity)
      mockRepository.save.mockResolvedValue(null)

      await expect(service.create(createDto)).rejects.toThrow()
    })
  })

  describe('updateBy', () => {
    it('should update admin successfully', async () => {
      const updateDto = { fullName: 'Updated Admin' }
      const updatedEntity = { ...mockAdminEntity, fullName: 'Updated Admin' }

      mockRepository.updateBy.mockResolvedValue({
        updateResult: { affected: 1 },
        updatedEntity,
      })

      const result = await service.updateBy({ id: mockAdminId }, updateDto)

      expect(mockRepository.updateBy).toHaveBeenCalledWith({ id: mockAdminId }, updateDto)
      expect(result).toEqual(updatedEntity)
    })

    it('should throw not found exception when no admin updated', async () => {
      const updateDto = { fullName: 'Updated Admin' }

      mockRepository.updateBy.mockResolvedValue({
        updateResult: { affected: 0 },
        updatedEntity: null,
      })

      await expect(service.updateBy({ id: mockAdminId }, updateDto)).rejects.toThrow()
    })
  })

  describe('softDeleteBy', () => {
    it('should soft delete admin successfully', async () => {
      mockRepository.softDelete.mockResolvedValue({ affected: 1 })

      const result = await service.softDeleteBy({ id: mockAdminId })

      expect(mockRepository.softDelete).toHaveBeenCalledWith({ id: mockAdminId })
      expect(result).toEqual({ affected: 1 })
    })

    it('should throw not found exception when no admin to soft delete', async () => {
      mockRepository.softDelete.mockResolvedValue({ affected: 0 })

      await expect(service.softDeleteBy({ id: mockAdminId })).rejects.toThrow()
    })
  })

  describe('restoreSoftDeleteBy', () => {
    it('should restore soft deleted admin successfully', async () => {
      mockRepository.restore.mockResolvedValue({ affected: 1 })

      const result = await service.restoreSoftDeleteBy({ id: mockAdminId })

      expect(mockRepository.restore).toHaveBeenCalledWith({ id: mockAdminId })
      expect(result).toEqual({ affected: 1 })
    })

    it('should throw not found exception when no admin to restore', async () => {
      mockRepository.restore.mockResolvedValue({ affected: 0 })

      await expect(service.restoreSoftDeleteBy({ id: mockAdminId })).rejects.toThrow()
    })
  })

  describe('exists', () => {
    it('should return true when admin exists', async () => {
      mockRepository.existsBy.mockResolvedValue(true)

      const result = await service.exists({ email: 'admin@test.com' })

      expect(mockRepository.existsBy).toHaveBeenCalledWith({ email: 'admin@test.com' })
      expect(result).toBe(true)
    })

    it('should return false when admin does not exist', async () => {
      mockRepository.existsBy.mockResolvedValue(false)

      const result = await service.exists({ email: 'nonexistent@test.com' })

      expect(mockRepository.existsBy).toHaveBeenCalledWith({ email: 'nonexistent@test.com' })
      expect(result).toBe(false)
    })
  })

  describe('deleteBy', () => {
    it('should hard delete admin successfully', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 1 })

      const result = await service.deleteBy({ id: mockAdminId })

      expect(mockRepository.delete).toHaveBeenCalledWith({ id: mockAdminId })
      expect(result).toEqual({ affected: 1 })
    })

    it('should throw not found exception when no admin to delete', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 0 })

      await expect(service.deleteBy({ id: mockAdminId })).rejects.toThrow()
    })
  })

  describe('findMany', () => {
    it('should find multiple admins successfully', async () => {
      const mockAdmins = [mockAdminEntity]
      mockRepository.find.mockResolvedValue(mockAdmins)

      const result = await service.findMany({ role: Role.ADMIN })

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { role: Role.ADMIN },
        relations: [],
      })
      expect(result).toEqual(mockAdmins)
    })

    it('should find admins with relations', async () => {
      const mockAdmins = [mockAdminEntity]
      mockRepository.find.mockResolvedValue(mockAdmins)

      const result = await service.findMany({ role: Role.ADMIN }, ['refreshTokens'])

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { role: Role.ADMIN },
        relations: ['refreshTokens'],
      })
      expect(result).toEqual(mockAdmins)
    })
  })

  describe('count', () => {
    it('should count admins successfully', async () => {
      mockRepository.count.mockResolvedValue(5)

      const result = await service.count({ role: Role.ADMIN })

      expect(mockRepository.count).toHaveBeenCalledWith({ where: { role: Role.ADMIN } })
      expect(result).toBe(5)
    })

    it('should count all admins when no conditions provided', async () => {
      mockRepository.count.mockResolvedValue(10)

      const result = await service.count()

      expect(mockRepository.count).toHaveBeenCalledWith({ where: {} })
      expect(result).toBe(10)
    })
  })

  describe('findOneOrCreate', () => {
    it('should return existing admin when found', async () => {
      mockRepository.findOneBy.mockResolvedValue(mockAdminEntity)

      const result = await service.findOneOrCreate(
        { email: 'admin@test.com' },
        {
          email: 'admin@test.com',
          password: 'hashedPassword',
          fullName: 'Test Admin',
          role: Role.ADMIN,
        },
      )

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ email: 'admin@test.com' })
      expect(result).toEqual({ entity: mockAdminEntity, created: false })
    })

    it('should create new admin when not found', async () => {
      const createDto = {
        email: 'new@test.com',
        password: 'hashedPassword',
        fullName: 'New Admin',
        role: Role.ADMIN,
      }

      mockRepository.findOneBy.mockResolvedValue(null)
      mockRepository.create.mockReturnValue(mockAdminEntity)
      mockRepository.save.mockResolvedValue(mockAdminEntity)

      const result = await service.findOneOrCreate({ email: 'new@test.com' }, createDto)

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ email: 'new@test.com' })
      expect(mockRepository.create).toHaveBeenCalledWith(createDto)
      expect(mockRepository.save).toHaveBeenCalledWith(mockAdminEntity)
      expect(result).toEqual({ entity: mockAdminEntity, created: true })
    })
  })
})

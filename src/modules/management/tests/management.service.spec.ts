import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { MoreThan } from 'typeorm'
import { ManagementService } from '../services/management.service'
import { ManagementRepository } from '../repositories/management.repository'
import { ManagementEntity } from '../entities/management.entity'
import { Role } from '@common/enums'
import { Pagination } from '@common/dtos/pagination.dto'

describe('ManagementService', () => {
  let service: ManagementService
  let mockRepository: any

  const mockUserId = uuidv7()
  const mockUser: Partial<ManagementEntity> = {
    id: mockUserId,
    email: 'test@example.com',
    name: 'Test User',
    password: 'hashedPassword',
    role: Role.ADMIN,
    isActive: true,
    bio: 'Test bio',
    instagram_url: 'https://instagram.com/test',
    facebook_url: 'https://facebook.com/test',
    twitter_url: 'https://twitter.com/test',
    dribbble_url: 'https://dribbble.com/test',
    behance_url: 'https://behance.net/test',
    artstation_url: 'https://artstation.com/test',
    reset_pass_token: null,
    reset_pass_expires: null,
    accept_invite_token: null,
    accept_invite_expires: null,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: null,
  }

  beforeEach(async () => {
    mockRepository = {
      findOneBy: jest.fn(),
      findOneByOrNull: jest.fn(),
      findBy: jest.fn(),
      find: jest.fn(),
      findAllWithPagination: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      updateBy: jest.fn(),
      softDelete: jest.fn(),
      restore: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      existsBy: jest.fn(),
      target: ManagementEntity,
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ManagementService,
        {
          provide: ManagementRepository,
          useValue: mockRepository,
        },
      ],
    }).compile()

    service = module.get<ManagementService>(ManagementService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('findByResetPassToken', () => {
    it('should find user by valid reset password token', async () => {
      const token = 'valid_reset_token'
      const futureDate = new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now
      const userWithToken = {
        ...mockUser,
        reset_pass_token: token,
        reset_pass_expires: futureDate,
      }

      mockRepository.findOneBy.mockResolvedValue(userWithToken)

      const result = await service.findByResetPassToken(token)

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({
        reset_pass_token: token,
        reset_pass_expires: MoreThan(expect.any(Date)),
      })
      expect(result).toEqual(userWithToken)
    })

    it('should return null for invalid token', async () => {
      const token = 'invalid_token'
      mockRepository.findOneBy.mockResolvedValue(null)

      const result = await service.findByResetPassToken(token)

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({
        reset_pass_token: token,
        reset_pass_expires: MoreThan(expect.any(Date)),
      })
      expect(result).toBeNull()
    })

    it('should return null for expired token', async () => {
      const token = 'expired_token'
      mockRepository.findOneBy.mockResolvedValue(null) // MoreThan filter excludes expired tokens

      const result = await service.findByResetPassToken(token)

      expect(result).toBeNull()
    })
  })

  describe('findByAcceptInviteToken', () => {
    it('should find user by valid accept invite token', async () => {
      const token = 'valid_invite_token'
      const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
      const userWithToken = {
        ...mockUser,
        accept_invite_token: token,
        accept_invite_expires: futureDate,
      }

      mockRepository.findOneBy.mockResolvedValue(userWithToken)

      const result = await service.findByAcceptInviteToken(token)

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({
        accept_invite_token: token,
        accept_invite_expires: MoreThan(expect.any(Date)),
      })
      expect(result).toEqual(userWithToken)
    })

    it('should return null for invalid invite token', async () => {
      const token = 'invalid_invite_token'
      mockRepository.findOneBy.mockResolvedValue(null)

      const result = await service.findByAcceptInviteToken(token)

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({
        accept_invite_token: token,
        accept_invite_expires: MoreThan(expect.any(Date)),
      })
      expect(result).toBeNull()
    })

    it('should return null for expired invite token', async () => {
      const token = 'expired_invite_token'
      mockRepository.findOneBy.mockResolvedValue(null) // MoreThan filter excludes expired tokens

      const result = await service.findByAcceptInviteToken(token)

      expect(result).toBeNull()
    })
  })

  describe('inherited methods from AbstractService', () => {
    describe('findAllWithPagination', () => {
      it('should return paginated results', async () => {
        const pagination: Pagination = {
          page: 0,
          skip: 0,
          limit: 10,
          sortKey: 'created_at',
          sortAsc: 'DESC',
        }

        const mockItems = [mockUser, { ...mockUser, id: uuidv7(), email: 'test2@example.com' }]
        const mockResult = {
          items: mockItems,
          totalCount: 2,
        }

        mockRepository.findAllWithPagination.mockResolvedValue(mockResult)

        const result = await service.findAllWithPagination({}, [], pagination)

        expect(mockRepository.findAllWithPagination).toHaveBeenCalledWith(
          {},
          [],
          pagination.skip,
          pagination.limit,
          pagination.sortKey,
          pagination.sortAsc,
          undefined,
        )
        expect(result).toEqual({
          totalCount: 2,
          pages: 1,
          items: mockItems,
        })
      })

      it('should calculate correct number of pages', async () => {
        const pagination: Pagination = {
          page: 0,
          skip: 0,
          limit: 5,
          sortKey: 'created_at',
          sortAsc: 'DESC',
        }

        const mockResult = {
          items: [],
          totalCount: 12,
        }

        mockRepository.findAllWithPagination.mockResolvedValue(mockResult)

        const result = await service.findAllWithPagination({}, [], pagination)

        expect(result.pages).toBe(3) // Math.ceil(12 / 5) = 3
        expect(result.totalCount).toBe(12)
      })
    })

    describe('findOneBy', () => {
      it('should find entity by conditions', async () => {
        const conditions = { email: 'test@example.com' }
        mockRepository.findOneBy.mockResolvedValue(mockUser)

        const result = await service.findOneBy(conditions)

        expect(mockRepository.findOneBy).toHaveBeenCalledWith(conditions)
        expect(result).toEqual(mockUser)
      })

      it('should throw NotFoundException when entity not found', async () => {
        const conditions = { email: 'nonexistent@example.com' }
        mockRepository.findOneBy.mockResolvedValue(null)

        await expect(service.findOneBy(conditions)).rejects.toThrow()
      })
    })

    describe('findOneByOrNull', () => {
      it('should find entity by conditions', async () => {
        const conditions = { email: 'test@example.com' }
        mockRepository.findOneBy.mockResolvedValue(mockUser)

        const result = await service.findOneByOrNull(conditions)

        expect(mockRepository.findOneBy).toHaveBeenCalledWith(conditions)
        expect(result).toEqual(mockUser)
      })

      it('should return null when entity not found', async () => {
        const conditions = { email: 'nonexistent@example.com' }
        mockRepository.findOneBy.mockResolvedValue(null)

        const result = await service.findOneByOrNull(conditions)

        expect(result).toBeNull()
      })
    })

    describe('create', () => {
      it('should create new entity', async () => {
        const createData = {
          name: 'New User',
          email: 'new@example.com',
          password: 'password',
          role: Role.INSTRUCTOR,
        }

        const createdEntity = { ...mockUser, ...createData }
        mockRepository.create.mockReturnValue(createdEntity)
        mockRepository.save.mockResolvedValue(createdEntity)

        const result = await service.create(createData)

        expect(mockRepository.create).toHaveBeenCalledWith(createData)
        expect(mockRepository.save).toHaveBeenCalledWith(createdEntity)
        expect(result).toEqual(createdEntity)
      })
    })

    describe('updateBy', () => {
      it('should update entity by conditions', async () => {
        const conditions = { id: mockUserId }
        const updateData = { name: 'Updated Name' }
        const updatedEntity = { ...mockUser, name: 'Updated Name' }
        
        mockRepository.updateBy.mockResolvedValue({
          updatedEntity,
          updateResult: { affected: 1 }
        })

        const result = await service.updateBy(conditions, updateData)

        expect(mockRepository.updateBy).toHaveBeenCalledWith(conditions, updateData)
        expect(result).toEqual(updatedEntity)
      })
    })

    describe('softDeleteBy', () => {
      it('should soft delete entity by conditions', async () => {
        const conditions = { id: mockUserId }
        mockRepository.softDelete.mockResolvedValue({ affected: 1 })

        await service.softDeleteBy(conditions)

        expect(mockRepository.softDelete).toHaveBeenCalledWith(conditions)
      })
    })

    describe('restoreSoftDeleteBy', () => {
      it('should restore soft deleted entity by conditions', async () => {
        const conditions = { id: mockUserId }
        mockRepository.restore.mockResolvedValue({ affected: 1 })

        await service.restoreSoftDeleteBy(conditions)

        expect(mockRepository.restore).toHaveBeenCalledWith(conditions)
      })
    })

    describe('deleteBy', () => {
      it('should permanently delete entity by conditions', async () => {
        const conditions = { id: mockUserId }
        mockRepository.delete.mockResolvedValue({ affected: 1 })

        await service.deleteBy(conditions)

        expect(mockRepository.delete).toHaveBeenCalledWith(conditions)
      })
    })

    describe('count', () => {
      it('should count entities with conditions', async () => {
        const conditions = { role: Role.INSTRUCTOR }
        mockRepository.count.mockResolvedValue(5)

        const result = await service.count(conditions)

        expect(mockRepository.count).toHaveBeenCalledWith({ where: conditions })
        expect(result).toBe(5)
      })
    })

    describe('exists', () => {
      it('should check if entity exists', async () => {
        const conditions = { email: 'test@example.com' }
        mockRepository.existsBy.mockResolvedValue(true)

        const result = await service.exists(conditions)

        expect(mockRepository.existsBy).toHaveBeenCalledWith(conditions)
        expect(result).toBe(true)
      })

      it('should return false if entity does not exist', async () => {
        const conditions = { email: 'nonexistent@example.com' }
        mockRepository.existsBy.mockResolvedValue(false)

        const result = await service.exists(conditions)

        expect(mockRepository.existsBy).toHaveBeenCalledWith(conditions)
        expect(result).toBe(false)
      })
    })
  })
})
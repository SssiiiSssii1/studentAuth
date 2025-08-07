import { Role } from '@common/enums'
import { CustomConfigService } from '@common/config/config.service'
import { JwtService } from '@common/services/jwt.service'
import { TokenType } from '@common/types/token.type'
import { ManagementEntity } from '@modules/management/entities/management.entity'
import { UnauthorizedException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { RefreshTokenEntity } from '../entities/refreshToken.entity'
import { RefreshTokenRepo } from '../repositories/refreshToken.repo'
import { RefreshTokenService } from '../services/refreshToken.service'

describe('RefreshTokenService', () => {
  let service: RefreshTokenService
  let mockRefreshTokenRepo: any
  let mockJwtService: any
  let mockConfigService: any

  const mockAdminId = uuidv7()
  const mockTokenId = uuidv7()
  const mockToken = 'mock-refresh-token-hex'
  const mockAccessToken = 'mock-access-token'

  const mockAdminEntity: ManagementEntity = {
    id: mockAdminId,
    email: 'admin@test.com',
    password: 'hashedPassword',
    name: 'Test Admin',
    reset_pass_token: null,
    reset_pass_expires: null,
    role: Role.ADMIN,
    isActive: true,
    refreshTokens: [],
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  const mockRefreshTokenEntity: RefreshTokenEntity = {
    id: mockTokenId,
    token: mockToken,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    is_revoked: false,
    manager: mockAdminEntity,
    user_id: mockAdminId,
    user_type: 'admin',
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    mockRefreshTokenRepo = {
      createRefreshToken: jest.fn(),
      findByToken: jest.fn(),
      revokeToken: jest.fn(),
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
      target: RefreshTokenEntity,
    }

    mockJwtService = {
      generateTokenPayload: jest.fn(),
      generateToken: jest.fn(),
    }

    mockConfigService = {
      getRefreshTokenExpiryMs: jest.fn().mockReturnValue(7 * 24 * 60 * 60 * 1000),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RefreshTokenService,
        {
          provide: RefreshTokenRepo,
          useValue: mockRefreshTokenRepo,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: CustomConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile()

    service = module.get<RefreshTokenService>(RefreshTokenService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('createRefreshToken', () => {
    it('should create refresh token successfully', async () => {
      mockRefreshTokenRepo.createRefreshToken.mockResolvedValue(mockRefreshTokenEntity)

      const result = await service.createRefreshToken(mockAdminEntity)

      expect(mockRefreshTokenRepo.createRefreshToken).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Date),
        mockAdminEntity,
      )
      expect(result).toEqual(mockRefreshTokenEntity)
    })

    it('should create token with 7 days expiration', async () => {
      mockRefreshTokenRepo.createRefreshToken.mockResolvedValue(mockRefreshTokenEntity)

      await service.createRefreshToken(mockAdminEntity)

      const call = mockRefreshTokenRepo.createRefreshToken.mock.calls[0]
      const expiresDate = call[1] as Date
      const expectedExpires = new Date()
      expectedExpires.setDate(expectedExpires.getDate() + 7)

      const timeDiff = Math.abs(expiresDate.getTime() - expectedExpires.getTime())
      expect(timeDiff).toBeLessThan(60000)
    })
  })

  describe('refreshAccessToken', () => {
    it('should refresh access token successfully', async () => {
      const newRefreshToken = { ...mockRefreshTokenEntity, token: 'new-refresh-token' }
      const mockPayload = { sub: mockAdminId, userType: Role.ADMIN }

      mockRefreshTokenRepo.findByToken.mockResolvedValue(mockRefreshTokenEntity)
      mockRefreshTokenRepo.revokeToken.mockResolvedValue(undefined)
      mockRefreshTokenRepo.createRefreshToken.mockResolvedValue(newRefreshToken)
      mockJwtService.generateTokenPayload.mockReturnValue(mockPayload)
      mockJwtService.generateToken.mockReturnValue(mockAccessToken)

      const result = await service.refreshAccessToken(mockToken)

      expect(mockRefreshTokenRepo.findByToken).toHaveBeenCalledWith(mockToken)
      expect(mockRefreshTokenRepo.revokeToken).toHaveBeenCalledWith(mockToken)
      expect(mockJwtService.generateTokenPayload).toHaveBeenCalledWith(
        mockAdminEntity,
        TokenType.ACCESS,
        Role.ADMIN,
      )
      expect(mockJwtService.generateToken).toHaveBeenCalledWith(mockPayload, TokenType.ACCESS)
      expect(result).toEqual({
        accessToken: mockAccessToken,
        refreshToken: newRefreshToken.token,
      })
    })

    it('should throw UnauthorizedException when token not found', async () => {
      mockRefreshTokenRepo.findByToken.mockResolvedValue(null)

      await expect(service.refreshAccessToken(mockToken)).rejects.toThrow(
        new UnauthorizedException('Invalid refresh token'),
      )
    })

    it('should throw UnauthorizedException when token is revoked', async () => {
      const revokedToken = { ...mockRefreshTokenEntity, is_revoked: true }
      mockRefreshTokenRepo.findByToken.mockResolvedValue(revokedToken)

      await expect(service.refreshAccessToken(mockToken)).rejects.toThrow(
        new UnauthorizedException('Invalid refresh token'),
      )
    })

    it('should throw UnauthorizedException when token is expired', async () => {
      const expiredToken = {
        ...mockRefreshTokenEntity,
        expires_at: new Date(Date.now() - 24 * 60 * 60 * 1000),
      }
      mockRefreshTokenRepo.findByToken.mockResolvedValue(expiredToken)

      await expect(service.refreshAccessToken(mockToken)).rejects.toThrow(
        new UnauthorizedException('Refresh token has expired'),
      )
    })
  })

  describe('revokeToken', () => {
    it('should revoke token successfully', async () => {
      mockRefreshTokenRepo.revokeToken.mockResolvedValue(undefined)

      await service.revokeToken(mockToken)

      expect(mockRefreshTokenRepo.revokeToken).toHaveBeenCalledWith(mockToken)
    })
  })
})

import { Test, TestingModule } from '@nestjs/testing'
import { BadRequestException, ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { v7 as uuidv7 } from 'uuid'
import { AuthService } from '../Services/auth.service'
import { ManagementService } from '@modules/management/services/management.service'
import { RefreshTokenService } from '@modules/refresh-token/services/refreshToken.service'
import { JwtService } from '@common/services/jwt.service'
import { HashService } from '@common/services/hashing.service'
import { EmailService } from '@common/services/email.service'
import { CustomConfigService } from '@common/config/config.service'
import { Role } from '@common/enums'
import { ManagementEntity } from '@modules/management/entities/management.entity'
import { LoginDTO } from '../dtos/login.DTO'
import { ChangePassword } from '../dtos/changePassword.DTO'
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO'
import { RequestPasswordResetOtpDto, ResetPasswordDto } from '../dtos/reset-password-otp.dto'

describe('AuthService', () => {
  let service: AuthService
  let mockManagementService: any
  let mockRefreshTokenService: any
  let mockJwtService: any
  let mockHashService: any
  let mockEmailService: any
  let mockConfigService: any
  let mockAbstractResponse: any

  const mockUserId = uuidv7()
  const mockUser: Partial<ManagementEntity> = {
    id: mockUserId,
    email: 'test@example.com',
    name: 'Test User',
    password: 'hashedPassword',
    role: Role.ADMIN,
    isActive: true,
    reset_pass_token: null,
    reset_pass_expires: null,
  }

  beforeEach(async () => {
    mockManagementService = {
      findOneByOrNull: jest.fn(),
      findOneBy: jest.fn(),
      findByResetPassToken: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateBy: jest.fn(),
    }

    mockRefreshTokenService = {
      createRefreshToken: jest.fn(),
      findByToken: jest.fn(),
      removeToken: jest.fn(),
      revokeAllUserTokens: jest.fn(),
      refreshAccessToken: jest.fn(),
    }

    mockJwtService = {
      generateTokens: jest.fn(),
      generateTokenPayload: jest.fn(),
      generateToken: jest.fn(),
      verifyToken: jest.fn(),
      decode: jest.fn(),
    }

    mockHashService = {
      compare: jest.fn(),
      hash: jest.fn(),
    }

    mockEmailService = {
      sendPasswordResetOtp: jest.fn(),
    }

    mockConfigService = {
      get: jest.fn(),
      getCookiesDomain: jest.fn().mockReturnValue('localhost'),
      getAccessTokenExpiryMs: jest.fn().mockReturnValue(15 * 60 * 1000),
      getRefreshTokenExpiryMs: jest.fn().mockReturnValue(7 * 24 * 60 * 60 * 1000),
    }

    mockAbstractResponse = {
      cookie: jest.fn(),
      setCookie: jest.fn(),
      clearCookie: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: ManagementService,
          useValue: mockManagementService,
        },
        {
          provide: RefreshTokenService,
          useValue: mockRefreshTokenService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: HashService,
          useValue: mockHashService,
        },
        {
          provide: EmailService,
          useValue: mockEmailService,
        },
        {
          provide: CustomConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile()

    service = module.get<AuthService>(AuthService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('login', () => {
    const loginDto: LoginDTO = {
      email: 'test@example.com',
      password: 'password123',
    }

    it('should successfully login with valid credentials', async () => {
      const mockAccessToken = 'access_token'
      const mockRefreshTokenEntity = { token: 'refresh_token' }
      const mockPayload = { sub: mockUser.id, email: mockUser.email, role: mockUser.role }

      mockManagementService.findOneByOrNull.mockResolvedValue(mockUser)
      mockHashService.compare.mockResolvedValue(true)
      mockJwtService.generateTokenPayload.mockReturnValue(mockPayload)
      mockJwtService.generateToken.mockReturnValue(mockAccessToken)
      mockRefreshTokenService.createRefreshToken.mockResolvedValue(mockRefreshTokenEntity)
      mockAbstractResponse.setCookie = jest.fn()

      const result = await service.login(loginDto, mockAbstractResponse)

      expect(mockManagementService.findOneByOrNull).toHaveBeenCalledWith({
        email: loginDto.email,
      })
      expect(mockHashService.compare).toHaveBeenCalledWith(
        loginDto.password,
        mockUser.password,
      )
      expect(mockRefreshTokenService.createRefreshToken).toHaveBeenCalledWith(mockUser)
      expect(result).toEqual({
        user: {
          accessToken: mockAccessToken,
          id: mockUser.id,
          email: mockUser.email,
          fullName: mockUser.name,
          role: mockUser.role,
        },
      })
    })

    it('should throw UnauthorizedException for invalid email', async () => {
      mockManagementService.findOneByOrNull.mockResolvedValue(null)

      await expect(service.login(loginDto, mockAbstractResponse)).rejects.toThrow(
        UnauthorizedException,
      )
      expect(mockManagementService.findOneByOrNull).toHaveBeenCalledWith({
        email: loginDto.email,
      })
    })

    it('should throw UnauthorizedException for invalid password', async () => {
      mockManagementService.findOneByOrNull.mockResolvedValue(mockUser)
      mockHashService.compare.mockResolvedValue(false)

      await expect(service.login(loginDto, mockAbstractResponse)).rejects.toThrow(
        UnauthorizedException,
      )
      expect(mockHashService.compare).toHaveBeenCalledWith(
        loginDto.password,
        mockUser.password,
      )
    })

    it('should throw UnauthorizedException for inactive user', async () => {
      const inactiveUser = { ...mockUser, isActive: false }
      mockManagementService.findOneByOrNull.mockResolvedValue(inactiveUser)
      mockHashService.compare.mockResolvedValue(true)

      await expect(service.login(loginDto, mockAbstractResponse)).rejects.toThrow(
        UnauthorizedException,
      )
    })
  })

  describe('changePassword', () => {
    const mockEmail = 'test@example.com'

    it('should successfully change password', async () => {
      const changePasswordDto: ChangePassword = {
        oldPass: 'oldPassword',
        newPass: 'newPassword123',
        confirmNewPass: 'newPassword123',
      }

      mockManagementService.findOneBy.mockResolvedValue(mockUser)
      mockHashService.compare.mockResolvedValue(true)
      mockHashService.hash.mockResolvedValue('newHashedPassword')
      mockManagementService.updateBy.mockResolvedValue(undefined)

      const result = await service.changePassword(mockEmail, changePasswordDto)

      expect(mockManagementService.findOneBy).toHaveBeenCalledWith({
        email: mockEmail,
      })
      expect(mockHashService.compare).toHaveBeenCalledWith(
        changePasswordDto.oldPass,
        mockUser.password,
      )
      expect(mockHashService.hash).toHaveBeenCalledWith(changePasswordDto.newPass)
      expect(mockManagementService.updateBy).toHaveBeenCalledWith(
        { email: mockEmail },
        { password: 'newHashedPassword' }
      )
    })

    it('should throw NotFoundException for non-existent user', async () => {
      const changePasswordDto: ChangePassword = {
        oldPass: 'oldPassword',
        newPass: 'newPassword123',
        confirmNewPass: 'newPassword123',
      }

      mockManagementService.findOneBy.mockRejectedValue(new NotFoundException())

      await expect(
        service.changePassword(mockEmail, changePasswordDto),
      ).rejects.toThrow(NotFoundException)
    })

    it('should throw UnauthorizedException for incorrect old password', async () => {
      const changePasswordDto: ChangePassword = {
        oldPass: 'wrongPassword',
        newPass: 'newPassword123',
        confirmNewPass: 'newPassword123',
      }

      mockManagementService.findOneBy.mockResolvedValue(mockUser)
      mockHashService.compare.mockResolvedValue(false)

      await expect(
        service.changePassword(mockEmail, changePasswordDto),
      ).rejects.toThrow(UnauthorizedException)
    })

    it('should throw BadRequestException when passwords do not match', async () => {
      const mismatchedPasswordDto: ChangePassword = {
        oldPass: 'oldPassword',
        newPass: 'newPassword123',
        confirmNewPass: 'differentPassword',
      }

      mockManagementService.findOneBy.mockResolvedValue(mockUser)
      mockHashService.compare.mockResolvedValue(true) // Old password is correct

      await expect(
        service.changePassword(mockEmail, mismatchedPasswordDto),
      ).rejects.toThrow(BadRequestException)
    })
  })

  describe('changeEmail', () => {
    const currentEmail = 'test@example.com'
    const changeEmailDto: ChangeEmailDTO = {
      newEmail: 'new@example.com',
      confirmNewEmail: 'new@example.com',
    }

    it('should successfully change email', async () => {
      mockManagementService.findOneByOrNull.mockResolvedValue(null) // No existing user with new email
      mockManagementService.updateBy.mockResolvedValue(undefined)

      const result = await service.changeEmail(currentEmail, changeEmailDto)

      expect(mockManagementService.findOneByOrNull).toHaveBeenCalledWith({
        email: changeEmailDto.newEmail,
      })
      expect(mockManagementService.updateBy).toHaveBeenCalledWith(
        { email: currentEmail },
        { email: changeEmailDto.newEmail }
      )
      expect(result).toEqual({ message: 'Email updated successfully' })
    })

    it('should throw ConflictException for existing email', async () => {
      const existingUser = { ...mockUser, id: 'different-id' }
      mockManagementService.findOneByOrNull.mockResolvedValue(existingUser)

      await expect(
        service.changeEmail(currentEmail, changeEmailDto),
      ).rejects.toThrow(ConflictException)
    })

    it('should throw BadRequestException when emails do not match', async () => {
      const mismatchedEmailDto: ChangeEmailDTO = {
        newEmail: 'new@example.com',
        confirmNewEmail: 'different@example.com',
      }

      await expect(
        service.changeEmail(currentEmail, mismatchedEmailDto),
      ).rejects.toThrow(BadRequestException)
    })
  })

  describe('requestPasswordResetOtp', () => {
    const requestDto: RequestPasswordResetOtpDto = {
      email: 'test@example.com',
    }

    it('should successfully send password reset OTP', async () => {
      mockManagementService.findOneByOrNull.mockResolvedValue(mockUser)
      mockManagementService.updateBy.mockResolvedValue(undefined)
      mockEmailService.sendPasswordResetOtp.mockResolvedValue(undefined)

      const result = await service.requestPasswordResetOtp(requestDto)

      expect(mockManagementService.findOneByOrNull).toHaveBeenCalledWith({
        email: requestDto.email,
      })
      expect(mockManagementService.updateBy).toHaveBeenCalled()
      expect(mockEmailService.sendPasswordResetOtp).toHaveBeenCalled()
      expect(result).toEqual({
        message: 'OTP sent to your email',
      })
    })

    it('should throw NotFoundException for non-existent email', async () => {
      mockManagementService.findOneByOrNull.mockResolvedValue(null)

      await expect(service.requestPasswordResetOtp(requestDto)).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('resetPassword', () => {
    const resetDto: ResetPasswordDto = {
      token: 'reset_token',
      newPassword: 'newPassword123',
      confirmNewPassword: 'newPassword123',
    }

    it('should successfully reset password', async () => {
      const userWithResetToken = {
        ...mockUser,
        reset_pass_token: resetDto.token,
        reset_pass_expires: new Date(Date.now() + 10 * 60 * 1000), // Valid expiry
      }

      mockManagementService.findOneByOrNull.mockResolvedValue(userWithResetToken)
      mockHashService.hash.mockResolvedValue('newHashedPassword')
      mockManagementService.updateBy.mockResolvedValue(undefined)

      const result = await service.resetPassword(resetDto)

      expect(mockManagementService.findOneByOrNull).toHaveBeenCalledWith({
        reset_pass_token: resetDto.token,
      })
      expect(mockHashService.hash).toHaveBeenCalledWith(resetDto.newPassword)
      expect(result).toEqual({ message: 'Password has been reset successfully' })
    })

    it('should throw UnauthorizedException for invalid token', async () => {
      mockManagementService.findOneByOrNull.mockResolvedValue(null)

      await expect(service.resetPassword(resetDto)).rejects.toThrow(
        UnauthorizedException,
      )
    })

    it('should throw BadRequestException when passwords do not match', async () => {
      const mismatchedResetDto: ResetPasswordDto = {
        token: 'reset_token',
        newPassword: 'newPassword123',
        confirmNewPassword: 'differentPassword',
      }

      await expect(service.resetPassword(mismatchedResetDto)).rejects.toThrow(
        BadRequestException,
      )
    })
  })

  describe('logout', () => {
    it('should successfully logout user', async () => {
      const userId = mockUserId
      mockRefreshTokenService.revokeAllUserTokens.mockResolvedValue(undefined)
      mockAbstractResponse.clearCookie = jest.fn()

      await service.logout(userId, mockAbstractResponse)

      expect(mockRefreshTokenService.revokeAllUserTokens).toHaveBeenCalledWith(userId)
      expect(mockAbstractResponse.clearCookie).toHaveBeenCalledWith('accessToken', expect.any(Object))
      expect(mockAbstractResponse.clearCookie).toHaveBeenCalledWith('refreshToken', expect.any(Object))
    })
  })

  describe('refreshAccessToken', () => {
    it('should successfully refresh access token', async () => {
      const refreshToken = 'refresh_token'
      const newTokens = {
        accessToken: 'new_access_token',
        refreshToken: 'new_refresh_token',
      }
      const mockDecodedPayload = { sub: mockUser.id }

      mockRefreshTokenService.refreshAccessToken.mockResolvedValue(newTokens)
      mockJwtService.decode.mockReturnValue(mockDecodedPayload)
      mockManagementService.findOneBy.mockResolvedValue(mockUser)
      mockAbstractResponse.setCookie = jest.fn()

      const result = await service.refreshAccessToken(refreshToken, mockAbstractResponse)

      expect(mockRefreshTokenService.refreshAccessToken).toHaveBeenCalledWith(refreshToken)
      expect(mockJwtService.decode).toHaveBeenCalledWith(newTokens.accessToken)
      expect(mockManagementService.findOneBy).toHaveBeenCalledWith({ id: mockUser.id })
      expect(result).toEqual({
        user: {
          accessToken: newTokens.accessToken,
          id: mockUser.id,
          email: mockUser.email,
          fullName: mockUser.name,
          role: mockUser.role,
        },
      })
    })

    it('should throw UnauthorizedException for invalid refresh token', async () => {
      const refreshToken = 'invalid_token'
      mockRefreshTokenService.refreshAccessToken.mockRejectedValue(new UnauthorizedException('Invalid refresh token'))

      await expect(
        service.refreshAccessToken(refreshToken, mockAbstractResponse),
      ).rejects.toThrow(UnauthorizedException)
    })
  })
})
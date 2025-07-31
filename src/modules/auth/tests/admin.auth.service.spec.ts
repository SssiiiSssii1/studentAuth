import { CustomConfigService } from '@common/config/config.service'
import { Role } from '@common/enums'
import { EmailService } from '@common/services/email.service'
import { HashService } from '@common/services/hashing.service'
import { JwtService } from '@common/services/jwt.service'
import { TokenType, UserType } from '@common/types/token.type'
import { AdminEntity } from '@modules/admin/entities/admin.entity'
import { AdminService } from '@modules/admin/services/admin.service'
import { RefreshTokenService } from '@modules/refresh-token/services/refreshToken.service'
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO'
import { ChangePassword } from '../dtos/changePassword.DTO'
import { LoginDTO } from '../dtos/login.DTO'
import { RequestPasswordResetOtpDto, ResetPasswordDto } from '../dtos/reset-password-otp.dto'
import { AuthService } from '../Services/admin.auth.service'

describe('AuthService', () => {
  let service: AuthService
  let mockAdminService: any
  let mockRefreshTokenService: any
  let mockJwtService: any
  let mockHashService: any
  let mockEmailService: any
  let mockConfigService: any
  let mockResponse: any

  const mockAdminId = uuidv7()
  const mockAccessToken = 'mockAccessToken'
  const mockRefreshToken = 'mockRefreshToken'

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
    mockAdminService = {
      findOneBy: jest.fn(),
      findOneWithoutThrowingError: jest.fn(),
      updateBy: jest.fn(),
    }

    mockRefreshTokenService = {
      refreshAccessToken: jest.fn(),
    }

    mockJwtService = {
      generateTokenPayload: jest.fn(),
      generateToken: jest.fn(),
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
      getCookiesDomain: jest.fn().mockReturnValue('test-domain.com'),
    }

    mockResponse = {
      setCookie: jest.fn(),
      clearCookie: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: AdminService,
          useValue: mockAdminService,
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
    it('should login successfully with valid credentials', async () => {
      const loginDto: LoginDTO = {
        email: 'admin@test.com',
        password: 'password123',
      }

      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)
      mockHashService.compare.mockResolvedValue(true)
      mockJwtService.generateTokenPayload.mockReturnValue({ sub: mockAdminId })
      mockJwtService.generateToken
        .mockReturnValueOnce(mockAccessToken)
        .mockReturnValueOnce(mockRefreshToken)
      mockConfigService.get.mockReturnValue('development')

      const result = await service.login(loginDto, mockResponse)

      expect(mockAdminService.findOneBy).toHaveBeenCalledWith({ email: loginDto.email })
      expect(mockHashService.compare).toHaveBeenCalledWith(
        loginDto.password,
        mockAdminEntity.password,
      )
      expect(mockResponse.setCookie).toHaveBeenCalledTimes(2)
      expect(result).toEqual({
        user: {
          id: mockAdminEntity.id,
          email: mockAdminEntity.email,
          fullName: mockAdminEntity.fullName,
          role: mockAdminEntity.role,
          accessToken: mockAccessToken,
        },
      })
    })

    it('should throw UnauthorizedException with invalid credentials', async () => {
      const loginDto: LoginDTO = {
        email: 'admin@test.com',
        password: 'wrongpassword',
      }

      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)
      mockHashService.compare.mockResolvedValue(false)

      await expect(service.login(loginDto, mockResponse)).rejects.toThrow(
        new UnauthorizedException('Invalid credentials'),
      )
    })
  })

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const oldRefreshToken = 'oldRefreshToken'
      const newTokens = {
        accessToken: 'newAccessToken',
        refreshToken: 'newRefreshToken',
      }

      mockRefreshTokenService.refreshAccessToken.mockResolvedValue(newTokens)
      mockJwtService.decode.mockReturnValue({ sub: mockAdminId })
      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)
      mockConfigService.get.mockReturnValue('development')

      const result = await service.refreshToken(oldRefreshToken, mockResponse)

      expect(mockRefreshTokenService.refreshAccessToken).toHaveBeenCalledWith(oldRefreshToken)
      expect(mockJwtService.decode).toHaveBeenCalledWith(newTokens.accessToken)
      expect(mockAdminService.findOneBy).toHaveBeenCalledWith({ id: mockAdminId })
      expect(mockResponse.setCookie).toHaveBeenCalledTimes(2)
      expect(result).toEqual({
        user: {
          id: mockAdminEntity.id,
          email: mockAdminEntity.email,
          fullName: mockAdminEntity.fullName,
          role: mockAdminEntity.role,
          accessToken: newTokens.accessToken,
        },
      })
    })

    it('should throw UnauthorizedException with invalid refresh token', async () => {
      const oldRefreshToken = 'invalidRefreshToken'

      mockRefreshTokenService.refreshAccessToken.mockRejectedValue(new Error('Invalid token'))

      await expect(service.refreshToken(oldRefreshToken, mockResponse)).rejects.toThrow(
        new UnauthorizedException('Invalid refresh token'),
      )
    })
  })

  describe('logout', () => {
    it('should logout successfully', async () => {
      mockConfigService.get.mockReturnValue('development')

      await service.logout(mockAdminId, mockResponse)

      expect(mockResponse.clearCookie).toHaveBeenCalledTimes(2)
    })
  })

  describe('getCurrentUser', () => {
    it('should return current user successfully', async () => {
      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)

      const result = await service.getCurrentUser(mockAdminId)

      expect(mockAdminService.findOneBy).toHaveBeenCalledWith({ id: mockAdminId })
      expect(result).toEqual(mockAdminEntity)
    })

    it('should throw NotFoundException when user not found', async () => {
      mockAdminService.findOneBy.mockResolvedValue(null)

      await expect(service.getCurrentUser(mockAdminId)).rejects.toThrow(
        new NotFoundException('User not found'),
      )
    })
  })

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const email = 'admin@test.com'
      const changePasswordDto: ChangePassword = {
        oldPass: 'oldPassword',
        newPass: 'newPassword123',
        confirmNewPass: 'newPassword123',
      }

      const updatedAdmin = { ...mockAdminEntity, password: 'newHashedPassword' }

      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)
      mockHashService.compare.mockResolvedValue(true)
      mockHashService.hash.mockResolvedValue('newHashedPassword')
      mockAdminService.updateBy.mockResolvedValue(updatedAdmin)

      const result = await service.changePassword(email, changePasswordDto)

      expect(mockAdminService.findOneBy).toHaveBeenCalledWith({ email })
      expect(mockHashService.compare).toHaveBeenCalledWith(
        changePasswordDto.oldPass,
        mockAdminEntity.password,
      )
      expect(mockHashService.hash).toHaveBeenCalledWith(changePasswordDto.newPass)
      expect(mockAdminService.updateBy).toHaveBeenCalledWith(
        { email },
        { password: 'newHashedPassword' },
      )
      expect(result).toEqual(updatedAdmin)
    })

    it('should throw UnauthorizedException with wrong old password', async () => {
      const email = 'admin@test.com'
      const changePasswordDto: ChangePassword = {
        oldPass: 'wrongOldPassword',
        newPass: 'newPassword123',
        confirmNewPass: 'newPassword123',
      }

      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)
      mockHashService.compare.mockResolvedValue(false)

      await expect(service.changePassword(email, changePasswordDto)).rejects.toThrow(
        new UnauthorizedException({ message: 'Wrong old password' }),
      )
    })

    it('should throw BadRequestException when passwords do not match', async () => {
      const email = 'admin@test.com'
      const changePasswordDto: ChangePassword = {
        oldPass: 'oldPassword',
        newPass: 'newPassword123',
        confirmNewPass: 'differentPassword',
      }

      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)
      mockHashService.compare.mockResolvedValue(true)

      await expect(service.changePassword(email, changePasswordDto)).rejects.toThrow(
        new BadRequestException({ message: 'New password and confirmation do not match' }),
      )
    })
  })

  describe('changeEmail', () => {
    it('should change email successfully', async () => {
      const currentEmail = 'admin@test.com'
      const changeEmailDto: ChangeEmailDTO = {
        newEmail: 'newemail@test.com',
        confirmNewEmail: 'newemail@test.com',
      }

      mockAdminService.findOneWithoutThrowingError.mockResolvedValue(null)
      mockAdminService.updateBy.mockResolvedValue({
        ...mockAdminEntity,
        email: changeEmailDto.newEmail,
      })

      const result = await service.changeEmail(currentEmail, changeEmailDto)

      expect(mockAdminService.findOneWithoutThrowingError).toHaveBeenCalledWith({
        email: changeEmailDto.newEmail,
      })
      expect(mockAdminService.updateBy).toHaveBeenCalledWith(
        { email: currentEmail },
        { email: changeEmailDto.newEmail },
      )
      expect(result).toEqual({ message: 'Email updated successfully' })
    })

    it('should return success message when changing to same email', async () => {
      const currentEmail = 'admin@test.com'
      const changeEmailDto: ChangeEmailDTO = {
        newEmail: 'admin@test.com',
        confirmNewEmail: 'admin@test.com',
      }

      const result = await service.changeEmail(currentEmail, changeEmailDto)

      expect(result).toEqual({ message: 'Email updated successfully' })
      expect(mockAdminService.findOneWithoutThrowingError).not.toHaveBeenCalled()
    })

    it('should throw ConflictException when email already exists', async () => {
      const currentEmail = 'admin@test.com'
      const changeEmailDto: ChangeEmailDTO = {
        newEmail: 'existing@test.com',
        confirmNewEmail: 'existing@test.com',
      }

      mockAdminService.findOneWithoutThrowingError.mockResolvedValue(mockAdminEntity)

      await expect(service.changeEmail(currentEmail, changeEmailDto)).rejects.toThrow(
        new ConflictException('Email already exists'),
      )
    })

    it('should throw BadRequestException when emails do not match', async () => {
      const currentEmail = 'admin@test.com'
      const changeEmailDto: ChangeEmailDTO = {
        newEmail: 'newemail@test.com',
        confirmNewEmail: 'different@test.com',
      }

      await expect(service.changeEmail(currentEmail, changeEmailDto)).rejects.toThrow(
        new BadRequestException({ message: 'New Email and confirmation do not match' }),
      )
    })
  })

  describe('requestPasswordResetOtp', () => {
    it('should send password reset OTP successfully', async () => {
      const requestDto: RequestPasswordResetOtpDto = {
        email: 'admin@test.com',
      }
      const origin = 'http://localhost:3000'

      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)
      mockAdminService.updateBy.mockResolvedValue(mockAdminEntity)
      mockEmailService.sendPasswordResetOtp.mockResolvedValue(true)

      const result = await service.requestPasswordResetOtp(requestDto, origin)

      expect(mockAdminService.findOneBy).toHaveBeenCalledWith({ email: requestDto.email })
      expect(mockAdminService.updateBy).toHaveBeenCalledWith(
        { email: requestDto.email },
        expect.objectContaining({
          reset_pass_token: expect.any(String),
          reset_pass_expires: expect.any(Date),
        }),
      )
      expect(mockEmailService.sendPasswordResetOtp).toHaveBeenCalled()
      expect(result).toEqual({ message: 'OTP sent to your email' })
    })
  })

  describe('resetPasswordWithOtp', () => {
    it('should reset password with valid OTP successfully', async () => {
      const otp = '123456'
      const resetDto: ResetPasswordDto = {
        newPassword: 'newPassword123',
        confirmNewPassword: 'newPassword123',
      }

      const adminWithOtp = {
        ...mockAdminEntity,
        reset_pass_token: otp,
        reset_pass_expires: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now
      }

      mockAdminService.findOneBy.mockResolvedValue(adminWithOtp)
      mockHashService.hash.mockResolvedValue('newHashedPassword')
      mockAdminService.updateBy.mockResolvedValue(mockAdminEntity)

      const result = await service.resetPasswordWithOtp(resetDto, otp)

      expect(mockAdminService.findOneBy).toHaveBeenCalledWith({ reset_pass_token: otp })
      expect(mockHashService.hash).toHaveBeenCalledWith(resetDto.newPassword)
      expect(mockAdminService.updateBy).toHaveBeenCalledWith(
        { id: adminWithOtp.id },
        {
          password: 'newHashedPassword',
          reset_pass_token: null,
          reset_pass_expires: null,
        },
      )
      expect(result).toEqual({ message: 'Password has been reset successfully' })
    })

    it('should throw BadRequestException when passwords do not match', async () => {
      const otp = '123456'
      const resetDto: ResetPasswordDto = {
        newPassword: 'newPassword123',
        confirmNewPassword: 'differentPassword',
      }

      await expect(service.resetPasswordWithOtp(resetDto, otp)).rejects.toThrow(
        new BadRequestException({ message: 'New password and confirmation do not match' }),
      )
    })

    it('should throw UnauthorizedException with expired OTP', async () => {
      const otp = '123456'
      const resetDto: ResetPasswordDto = {
        newPassword: 'newPassword123',
        confirmNewPassword: 'newPassword123',
      }

      const adminWithExpiredOtp = {
        ...mockAdminEntity,
        reset_pass_token: otp,
        reset_pass_expires: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
      }

      mockAdminService.findOneBy.mockResolvedValue(adminWithExpiredOtp)

      await expect(service.resetPasswordWithOtp(resetDto, otp)).rejects.toThrow(
        new UnauthorizedException({ message: 'Invalid or expired OTP' }),
      )
    })
  })

  describe('validatePassword', () => {
    it('should validate password successfully', async () => {
      const email = 'admin@test.com'
      const password = 'correctPassword'

      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)
      mockHashService.compare.mockResolvedValue(true)

      const result = await service.validatePassword(email, password)

      expect(mockAdminService.findOneBy).toHaveBeenCalledWith({ email })
      expect(mockHashService.compare).toHaveBeenCalledWith(password, mockAdminEntity.password)
      expect(result).toEqual({ message: 'Password is correct' })
    })

    it('should throw UnauthorizedException with invalid password', async () => {
      const email = 'admin@test.com'
      const password = 'wrongPassword'

      mockAdminService.findOneBy.mockResolvedValue(mockAdminEntity)
      mockHashService.compare.mockResolvedValue(false)

      await expect(service.validatePassword(email, password)).rejects.toThrow(
        new UnauthorizedException({ message: 'Invalid password' }),
      )
    })
  })

  describe('generateUserToken', () => {
    it('should generate access token successfully', () => {
      const mockPayload = { sub: mockAdminId, userType: UserType.ADMIN }

      mockJwtService.generateTokenPayload.mockReturnValue(mockPayload)
      mockJwtService.generateToken.mockReturnValue(mockAccessToken)

      const result = service.generateUserToken(mockAdminEntity)

      expect(mockJwtService.generateTokenPayload).toHaveBeenCalledWith(
        mockAdminEntity,
        TokenType.ACCESS,
        UserType.ADMIN,
      )
      expect(mockJwtService.generateToken).toHaveBeenCalledWith(mockPayload, TokenType.ACCESS)
      expect(result).toBe(mockAccessToken)
    })
  })

  describe('generateUserRefreshToken', () => {
    it('should generate refresh token successfully', () => {
      const mockPayload = { sub: mockAdminId, userType: UserType.ADMIN }

      mockJwtService.generateTokenPayload.mockReturnValue(mockPayload)
      mockJwtService.generateToken.mockReturnValue(mockRefreshToken)

      const result = service.generateUserRefreshToken(mockAdminEntity)

      expect(mockJwtService.generateTokenPayload).toHaveBeenCalledWith(
        mockAdminEntity,
        TokenType.REFRESH,
        UserType.ADMIN,
      )
      expect(mockJwtService.generateToken).toHaveBeenCalledWith(mockPayload, TokenType.REFRESH)
      expect(result).toBe(mockRefreshToken)
    })
  })
})

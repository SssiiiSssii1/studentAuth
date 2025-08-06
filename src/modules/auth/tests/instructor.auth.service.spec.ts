import { Test, TestingModule } from '@nestjs/testing'
import { BadRequestException, NotFoundException } from '@nestjs/common'
import { v7 as uuidv7 } from 'uuid'
import { InstructorAuthService } from '../Services/instructor.auth.service'
import { ManagementService } from '@modules/management/services/management.service'
import { EmailService } from '@common/services/email.service'
import { HashService } from '@common/services/hashing.service'
import { Role } from '@common/enums'
import { ManagementEntity } from '@modules/management/entities/management.entity'
import { CreateInstructorDto } from '../dtos/create-instructor.dto'
import { AcceptInstructorInvitationDto } from '../dtos/accept-instructor-invitation.dto'

describe('InstructorAuthService', () => {
  let service: InstructorAuthService
  let mockManagementService: any
  let mockEmailService: any
  let mockHashService: any

  const mockInstructorId = uuidv7()
  const mockInstructor: Partial<ManagementEntity> = {
    id: mockInstructorId,
    email: 'instructor@example.com',
    name: 'John Smith',
    role: Role.INSTRUCTOR,
    isActive: false,
    accept_invite_token: 'invitation_token',
    accept_invite_expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    password: '',
  }

  beforeEach(async () => {
    mockManagementService = {
      findOneByOrNull: jest.fn(),
      create: jest.fn(),
    }

    mockEmailService = {
      sendInstructorInvitation: jest.fn(),
    }

    mockHashService = {
      hash: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InstructorAuthService,
        {
          provide: ManagementService,
          useValue: mockManagementService,
        },
        {
          provide: EmailService,
          useValue: mockEmailService,
        },
        {
          provide: HashService,
          useValue: mockHashService,
        },
      ],
    }).compile()

    service = module.get<InstructorAuthService>(InstructorAuthService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('createInstructor', () => {
    const createInstructorDto: CreateInstructorDto = {
      name: 'John Smith',
      email: 'instructor@example.com',
      bio: 'Expert in 3D animation with 10+ years of experience',
      instagram_url: 'https://www.instagram.com/john_smith',
      facebook_url: 'https://www.facebook.com/john.smith',
      twitter_url: 'https://www.twitter.com/john_smith',
      dribbble_url: 'https://www.dribbble.com/john_smith',
      behance_url: 'https://www.behance.net/john_smith',
      artstation_url: 'https://www.artstation.com/john_smith',
    }

    const baseUrl = 'http://localhost:3000'

    it('should successfully create instructor and send invitation', async () => {
      const createdInstructor = {
        ...mockInstructor,
        ...createInstructorDto,
        accept_invite_token: expect.any(String),
        accept_invite_expires: expect.any(Date),
      }

      mockManagementService.findOneByOrNull.mockResolvedValue(null) // No existing instructor
      mockManagementService.create
        .mockResolvedValueOnce(createdInstructor) // First call returns created instructor
        .mockResolvedValueOnce(undefined) // Second call saves the instructor
      mockEmailService.sendInstructorInvitation.mockResolvedValue(undefined)

      const result = await service.createInstructor(createInstructorDto, baseUrl)

      expect(mockManagementService.findOneByOrNull).toHaveBeenCalledWith({
        email: createInstructorDto.email,
      })

      expect(mockManagementService.create).toHaveBeenCalledWith({
        ...createInstructorDto,
        role: Role.INSTRUCTOR,
        isActive: false,
        accept_invite_token: expect.any(String),
        accept_invite_expires: expect.any(Date),
        password: '',
      })

      expect(mockEmailService.sendInstructorInvitation).toHaveBeenCalledWith(
        createInstructorDto.email,
        expect.stringContaining('/auth/instructor/accept-invitation?token='),
      )

      expect(result).toEqual({
        message: 'Instructor invitation sent successfully',
        email: createInstructorDto.email,
      })
    })

    it('should throw BadRequestException if email already exists', async () => {
      mockManagementService.findOneByOrNull.mockResolvedValue(mockInstructor)

      await expect(
        service.createInstructor(createInstructorDto, baseUrl),
      ).rejects.toThrow(BadRequestException)

      expect(mockManagementService.findOneByOrNull).toHaveBeenCalledWith({
        email: createInstructorDto.email,
      })
      expect(mockManagementService.create).not.toHaveBeenCalled()
      expect(mockEmailService.sendInstructorInvitation).not.toHaveBeenCalled()
    })

    it('should generate unique invitation token and set expiry', async () => {
      mockManagementService.findOneByOrNull.mockResolvedValue(null)
      mockManagementService.create
        .mockResolvedValueOnce(mockInstructor)
        .mockResolvedValueOnce(undefined)
      mockEmailService.sendInstructorInvitation.mockResolvedValue(undefined)

      await service.createInstructor(createInstructorDto, baseUrl)

      const createCall = mockManagementService.create.mock.calls[0][0]
      expect(createCall.accept_invite_token).toBeDefined()
      expect(createCall.accept_invite_token).toHaveLength(64) // 32 bytes hex = 64 chars
      expect(createCall.accept_invite_expires).toBeInstanceOf(Date)
      expect(createCall.accept_invite_expires.getTime()).toBeGreaterThan(Date.now())
    })
  })

  describe('acceptInvitation', () => {
    const acceptInvitationDto: AcceptInstructorInvitationDto = {
      password: 'newPassword123',
      confirmPassword: 'newPassword123',
    }

    const validToken = 'valid_invitation_token'
    const hashedPassword = 'hashed_password'

    it('should successfully accept invitation and activate account', async () => {
      const instructorToActivate = {
        ...mockInstructor,
        accept_invite_token: validToken,
        accept_invite_expires: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
      }

      mockManagementService.findOneByOrNull.mockResolvedValue(instructorToActivate)
      mockHashService.hash.mockResolvedValue(hashedPassword)
      mockManagementService.create.mockResolvedValue(undefined)

      const result = await service.acceptInvitation(validToken, acceptInvitationDto)

      expect(mockManagementService.findOneByOrNull).toHaveBeenCalledWith({
        accept_invite_token: validToken,
        accept_invite_expires: expect.any(Object), // MoreThan(new Date())
        isActive: false,
      })

      expect(mockHashService.hash).toHaveBeenCalledWith(acceptInvitationDto.password)

      expect(mockManagementService.create).toHaveBeenCalledWith({
        ...instructorToActivate,
        password: hashedPassword,
        isActive: true,
        reset_pass_token: null,
        reset_pass_expires: null,
      })

      expect(result).toEqual({
        message: 'Account activated successfully',
        email: instructorToActivate.email,
      })
    })

    it('should throw NotFoundException for invalid token', async () => {
      mockManagementService.findOneByOrNull.mockResolvedValue(null)

      await expect(
        service.acceptInvitation('invalid_token', acceptInvitationDto),
      ).rejects.toThrow(NotFoundException)

      expect(mockHashService.hash).not.toHaveBeenCalled()
      expect(mockManagementService.create).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException for expired token', async () => {
      const expiredInstructor = {
        ...mockInstructor,
        accept_invite_expires: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
      }

      mockManagementService.findOneByOrNull.mockResolvedValue(null) // MoreThan filter excludes expired

      await expect(
        service.acceptInvitation(validToken, acceptInvitationDto),
      ).rejects.toThrow(NotFoundException)
    })

    it('should throw BadRequestException when passwords do not match', async () => {
      const mismatchedPasswordDto = {
        password: 'password123',
        confirmPassword: 'differentPassword',
      }

      const instructorToActivate = {
        ...mockInstructor,
        accept_invite_token: validToken,
        accept_invite_expires: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
      }

      mockManagementService.findOneByOrNull.mockResolvedValue(instructorToActivate)

      await expect(
        service.acceptInvitation(validToken, mismatchedPasswordDto),
      ).rejects.toThrow(BadRequestException)

      expect(mockManagementService.findOneByOrNull).toHaveBeenCalledWith({
        accept_invite_token: validToken,
        accept_invite_expires: expect.any(Object), // MoreThan(new Date())
        isActive: false,
      })
      expect(mockHashService.hash).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException for already active instructor', async () => {
      const activeInstructor = {
        ...mockInstructor,
        isActive: true,
      }

      mockManagementService.findOneByOrNull.mockResolvedValue(null) // isActive: false filter excludes active users

      await expect(
        service.acceptInvitation(validToken, acceptInvitationDto),
      ).rejects.toThrow(NotFoundException)
    })

    it('should clear reset password tokens when activating account', async () => {
      const instructorWithResetTokens = {
        ...mockInstructor,
        reset_pass_token: 'some_reset_token',
        reset_pass_expires: new Date(),
      }

      mockManagementService.findOneByOrNull.mockResolvedValue(instructorWithResetTokens)
      mockHashService.hash.mockResolvedValue(hashedPassword)
      mockManagementService.create.mockResolvedValue(undefined)

      await service.acceptInvitation(validToken, acceptInvitationDto)

      const updatedInstructor = mockManagementService.create.mock.calls[0][0]
      expect(updatedInstructor.reset_pass_token).toBeNull()
      expect(updatedInstructor.reset_pass_expires).toBeNull()
    })
  })
})
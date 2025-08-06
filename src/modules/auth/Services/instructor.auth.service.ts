import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common'
import { Role } from '@src/common/enums/role.enum'
import { EmailService } from '@src/common/services/email.service'
import { HashService } from '@src/common/services/hashing.service'
import { CreateInstructorDto } from '@src/modules/auth/dtos/create-instructor.dto'
import { ManagementService } from '@src/modules/management/services/management.service'
import { randomBytes } from 'crypto'
import { MoreThan } from 'typeorm'
import { AcceptInstructorInvitationDto } from '../dtos/accept-instructor-invitation.dto'

@Injectable()
export class InstructorAuthService {
    private readonly logger = new Logger(InstructorAuthService.name)

    constructor(
        private readonly emailService: EmailService,
        private readonly hashService: HashService,
        private readonly managementService: ManagementService,
    ) { }

    async createInstructor(createInstructorDto: CreateInstructorDto, baseUrl: string) {
        // Check if email already exists
        const existingInstructor = await this.managementService.findOneByOrNull({
            email: createInstructorDto.email,
        })

        if (existingInstructor) {
            throw new BadRequestException('Email already exists')
        }

        // Generate invitation token
        const invitationToken = randomBytes(32).toString('hex')
        const tokenExpiry = new Date()
        tokenExpiry.setHours(tokenExpiry.getHours() + 24) // Token valid for 24 hours

        // Create instructor with invitation token
        const instructor = await this.managementService.create({
            ...createInstructorDto,
            role: Role.INSTRUCTOR,
            isActive: false,
            accept_invite_token: invitationToken,
            accept_invite_expires: tokenExpiry,
            password: '',
        })

        await this.managementService.create(instructor)

        const resetUrl = `${baseUrl}/auth/instructor/accept-invitation?token=${invitationToken}`
        // Send invitation email
        await this.emailService.sendInstructorInvitation(instructor.email, resetUrl)

        return {
            message: 'Instructor invitation sent successfully',
            email: instructor.email,
        }
    }

    async acceptInvitation(token: string, acceptInvitationDto: AcceptInstructorInvitationDto) {
        const instructor = await this.managementService.findOneByOrNull({
            accept_invite_token: token,
            accept_invite_expires: MoreThan(new Date()),
            isActive: false,
        })

        if (!instructor) {
            throw new NotFoundException('Invalid or expired invitation token')
        }

        if (acceptInvitationDto.password !== acceptInvitationDto.confirmPassword) {
            throw new BadRequestException('Passwords do not match')
        }
        // Hash password and activate account
        const hashedPassword = await this.hashService.hash(acceptInvitationDto.password)

        instructor.password = hashedPassword
        instructor.isActive = true
        instructor.reset_pass_token = null
        instructor.reset_pass_expires = null

        await this.managementService.create(instructor)

        return {
            message: 'Account activated successfully',
            email: instructor.email,
        }
    }
}

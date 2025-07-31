import { BadRequestException, Injectable, NotFoundException, InternalServerErrorException, Logger, UnauthorizedException } from '@nestjs/common';
import { InstructorRepository } from '@src/modules/instructors/repositories/instructor.repository';
import { EmailService } from '@src/common/services/email.service';
import { HashService } from '@src/common/services/hashing.service';
import { JwtService } from '@src/common/services/jwt.service';
import { CreateInstructorDto } from '@src/modules/instructors/dtos/create-instructor.dto';
import { Role } from '@src/common/enums/role.enum';
import { AcceptInstructorInvitationDto } from '../dtos/accept-instructor-invitation.dto';
import { LoginDTO } from '../dtos/login.DTO';
import { randomBytes } from 'crypto';
import { MoreThan } from 'typeorm';
import { RefreshTokenService } from '@src/modules/refresh-token/services/refreshToken.service';
import { CustomConfigService } from '@src/common/config/config.service';
import { ManagementService } from '@src/modules/management/services/management.service';



@Injectable()
export class InstructorAuthService {
    private readonly logger = new Logger(InstructorAuthService.name);

    constructor(
        private readonly instructorRepository: InstructorRepository,
        private readonly emailService: EmailService,
        private readonly hashService: HashService,
        private readonly jwtService: JwtService,
        private readonly refreshTokenService: RefreshTokenService,
        private readonly configService: CustomConfigService,
        private readonly managementService: ManagementService,
    ) { }

    async createInstructor(createInstructorDto: CreateInstructorDto, baseUrl: string) {
        // Check if email already exists
        const existingInstructor = await this.managementService.findByEmail(
            createInstructorDto.email,
        );

        if (existingInstructor) {
            throw new BadRequestException('Email already exists');
        }

        // Generate invitation token
        const invitationToken = randomBytes(32).toString('hex');
        const tokenExpiry = new Date();
        tokenExpiry.setHours(tokenExpiry.getHours() + 24); // Token valid for 24 hours

        // Create instructor with invitation token
        const instructor = await this.managementService.create({
            ...createInstructorDto,
            role: Role.INSTRUCTOR,
            isActive: false,
            accept_invite_token: invitationToken,
            accept_invite_expires: tokenExpiry,
            password: '', // Temporary empty password
        });

        await this.managementService.save(instructor);

        const resetUrl = `${baseUrl}/auth/instructor/accept-invitation?token=${invitationToken}`
        // Send invitation email
        await this.emailService.sendInstructorInvitation(instructor.email, resetUrl)

        return {
            message: 'Instructor invitation sent successfully',
            email: instructor.email
        };
    }

    async acceptInvitation(token: string, acceptInvitationDto: AcceptInstructorInvitationDto) {
        const instructor = await this.managementService.findOneBy({

            accept_invite_token: token,
            accept_invite_expires: MoreThan(new Date()),
            isActive: false,

        });

        if (!instructor) {
            throw new NotFoundException('Invalid or expired invitation token');
        }
        
        if (acceptInvitationDto.password !== acceptInvitationDto.confirmPassword) {
            throw new BadRequestException('Passwords do not match');
        }
        // Hash password and activate account
        const hashedPassword = await this.hashService.hash(acceptInvitationDto.password);

        instructor.password = hashedPassword;
        instructor.isActive = true;
        instructor.reset_pass_token = null;
        instructor.reset_pass_expires = null;

        await this.managementService.save(instructor);

        return {
            message: 'Account activated successfully',
            email: instructor.email
        };
    }


}       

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
import { TokenType, UserType } from '@src/common/types/token.type';
import { ChangePassword } from '../dtos/changePassword.DTO';
import { InstructorEntity } from '@src/modules/instructors/entities/instructor.entity';
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO';
import { RequestPasswordResetOtpDto, ResetPasswordDto } from '../dtos/reset-password-otp.dto';
import { AbstractResponse } from '@src/common/helpers/nest.helper';
import { CustomConfigService } from '@src/common/config/config.service';
import { WrapperType } from '@src/common/types/wrapper.type';

export interface LoginResponse {
    user: {
        id: string;
        email: string;
        fullName: string;
        role: string;
    };
}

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
    ) { }

    async createInstructor(createInstructorDto: CreateInstructorDto, baseUrl: string) {
        // Check if email already exists
        const existingInstructor = await this.instructorRepository.findOneBy({
            email: createInstructorDto.email,
        });

        if (existingInstructor) {
            throw new BadRequestException('Email already exists');
        }

        // Generate invitation token
        const invitationToken = randomBytes(32).toString('hex');
        const tokenExpiry = new Date();
        tokenExpiry.setHours(tokenExpiry.getHours() + 24); // Token valid for 24 hours

        // Create instructor with invitation token
        const instructor = this.instructorRepository.create({
            ...createInstructorDto,
            role: Role.INSTRUCTOR,
            isActive: false,
            reset_pass_token: invitationToken,
            reset_pass_expires: tokenExpiry,
            password: '', // Temporary empty password
        });

        await this.instructorRepository.save(instructor);

        const resetUrl = `${baseUrl}/auth/instructor/accept-invitation?token=${invitationToken}`
        // Send invitation email
        await this.emailService.sendMail(
            instructor.email,
            'Invitation to Join as Instructor',
            `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333; text-align: center;">Welcome to Our Platform!</h1>
                <p style="color: #666; font-size: 16px;">You have been invited to join as an instructor.</p>
                <p style="color: #666; font-size: 16px;">Please click the button below to set up your account:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}"
                       style="background-color: #4CAF50; color: white; padding: 14px 28px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        Accept Invitation
                    </a>
                </div>
                <p style="color: #999; font-size: 14px; text-align: center;">This invitation link will expire in 24 hours.</p>
                <hr style="border: 1px solid #eee; margin: 20px 0;">
                <p style="color: #999; font-size: 12px; text-align: center;">
                    If you did not expect this invitation, please ignore this email.
                </p>
            </div>
            `
        );

        return {
            message: 'Instructor invitation sent successfully',
            email: instructor.email
        };
    }

    async acceptInvitation(token: string, acceptInvitationDto: AcceptInstructorInvitationDto) {
        const instructor = await this.instructorRepository.findOne({
            where: {
                reset_pass_token: token,
                reset_pass_expires: MoreThan(new Date()),
                isActive: false,
            }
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

        await this.instructorRepository.save(instructor);

        return {
            message: 'Account activated successfully',
            email: instructor.email
        };
    }

    async login(loginDto: LoginDTO, res: WrapperType<AbstractResponse>): Promise<LoginResponse> {
        try {
            const instructor = await this.instructorRepository.findOneBy({
                email: loginDto.email,
            });

            if (!instructor) {
                throw new BadRequestException('Invalid credentials');
            }

            if (!instructor.isActive) {
                throw new BadRequestException('Account is not active. Please check your email for activation instructions.');
            }

            const isPasswordValid = await this.hashService.compare(
                loginDto.password,
                instructor.password,
            );

            if (!isPasswordValid) {
                throw new BadRequestException('Invalid credentials');
            }

            // Generate tokens
            const payload = this.jwtService.generateTokenPayload(
                instructor,
                TokenType.ACCESS,
                UserType.INSTRUCTOR
            );
            const accessToken = this.jwtService.generateToken(payload, TokenType.ACCESS);
            const refreshToken = await this.refreshTokenService.createRefreshToken(instructor);

            // Set cookies
            res.setCookie('access_token', accessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                expires: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
            });

            res.setCookie('refresh_token', refreshToken.token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
            });

            // Return user data
            return {
                user: {
                    id: instructor.id,
                    email: instructor.email,
                    fullName: instructor.name,
                    role: instructor.role,
                }
            };
        } catch (error) {
            this.logger.error('Login error:', error);
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new InternalServerErrorException('An error occurred during login');
        }
    }

    async changePassword(email: string, data: ChangePassword) {
        try {
            // Find instructor
            const instructor = await this.instructorRepository.findOneBy({ email });

            if (!instructor) {
                throw new NotFoundException('Instructor not found');
            }

            // Verify old password
            try {
                const isOldPasswordValid = await this.hashService.compare(
                    data.oldPass,
                    instructor.password
                );

                if (!isOldPasswordValid) {
                    throw new BadRequestException('Current password is incorrect');
                }
            } catch (error) {
                this.logger.error('Error verifying old password:', error);
                throw new BadRequestException('Error verifying current password');
            }
            if (data.newPass !== data.confirmNewPass) {
                throw new BadRequestException('New password and confirmation do not match');
            }
            // Hash new password
            let hashedPassword: string;
            try {
                hashedPassword = await this.hashService.hash(data.newPass);
            } catch (error) {
                this.logger.error('Error hashing new password:', error);
                throw new InternalServerErrorException('Error processing new password');
            }

            // Save new password
            try {
                instructor.password = hashedPassword;
                await this.instructorRepository.save(instructor);
                return { message: 'Password updated successfully' };
            } catch (error) {
                this.logger.error('Error saving new password:', error);
                throw new InternalServerErrorException('Error saving new password');
            }

        } catch (error) {
            // Log the full error for debugging
            this.logger.error('Password change error:', {
                error: error,
                stack: error instanceof Error ? error.stack : undefined,
                email: email
            });

            // Rethrow specific errors
            if (error instanceof BadRequestException ||
                error instanceof NotFoundException ||
                error instanceof InternalServerErrorException) {
                throw error;
            }

            // For unknown errors, throw internal server error
            throw new InternalServerErrorException('An unexpected error occurred while changing password');
        }
    }

    async changeEmail(currentEmail: string, data: ChangeEmailDTO): Promise<{ message: string }> {
        try {
            // Find instructor
            const instructor = await this.instructorRepository.findOneBy({ email: currentEmail });
            if (!instructor) {
                throw new NotFoundException('Instructor not found');
            }


            // Validate email confirmation
            if (data.confirmNewEmail !== data.newEmail) {
                throw new BadRequestException('New Email and confirmation do not match');
            }

            // Skip if trying to change to same email
            if (currentEmail === data.newEmail) {
                return { message: 'Email updated successfully' };
            }

            // Check if new email already exists
            const emailExists = await this.instructorRepository.findOneBy({ email: data.newEmail });
            if (emailExists) {
                throw new BadRequestException('Email already in use');
            }

            // Update email
            instructor.email = data.newEmail;
            await this.instructorRepository.save(instructor);

            // Send confirmation email
            await this.emailService.sendMail(
                data.newEmail,
                'Email Changed Successfully',
                `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h1 style="color: #333; text-align: center;">Email Changed Successfully</h1>
                    <p style="color: #666; font-size: 16px;">Your email has been successfully updated to ${data.newEmail}.</p>
                    <p style="color: #666; font-size: 16px;">If you did not make this change, please contact support immediately.</p>
                </div>
                `
            );

            return { message: 'Email updated successfully' };
        } catch (error) {
            this.logger.error('Change email error:', error);
            if (error instanceof BadRequestException ||
                error instanceof UnauthorizedException ||
                error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to change email');
        }
    }

    async requestPasswordResetOtp(data: RequestPasswordResetOtpDto, origin?: string): Promise<{ message: string }> {
        const instructor = await this.instructorRepository.findOneBy({ email: data.email });
        if (!instructor) {
            throw new NotFoundException('Instructor not found');
        }

        // Generate 6-digit OTP
        const randomNum = parseInt(randomBytes(4).toString('hex'), 16);
        const otp = (100000 + (randomNum % 900000)).toString();
        const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

        // Save OTP and expiry
        instructor.reset_pass_token = otp;
        instructor.reset_pass_expires = expires;
        await this.instructorRepository.save(instructor);

        // Generate reset URL with OTP
        const baseUrl = origin || 'http://localhost:3000';
        const resetUrl = `${baseUrl}/auth/instructor/reset-password?otp=${otp}`;

        // Send email
        await this.emailService.sendMail(
            instructor.email,
            'Password Reset OTP',
            `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #333; text-align: center;">Password Reset Request</h1>
                <p style="color: #666; font-size: 16px;">You have requested to reset your password.</p>
                <p style="color: #666; font-size: 16px;">Your OTP is: <strong>${otp}</strong></p>
                <p style="color: #666; font-size: 16px;">Or click the button below to reset your password:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}"
                       style="background-color: #4CAF50; color: white; padding: 14px 28px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        Reset Password
                    </a>
                </div>
                <p style="color: #999; font-size: 14px; text-align: center;">This OTP will expire in 10 minutes.</p>
                <hr style="border: 1px solid #eee; margin: 20px 0;">
                <p style="color: #999; font-size: 12px; text-align: center;">
                    If you did not request this password reset, please ignore this email.
                </p>
            </div>
            `
        );

        return { message: 'OTP sent to your email' };
    }

    async resetPasswordWithOtp(data: ResetPasswordDto, otp: string): Promise<{ message: string }> {
        if (data.confirmNewPassword !== data.newPassword) {
            throw new BadRequestException('New password and confirmation do not match');
        }

        const instructor = await this.instructorRepository.findOneBy({ reset_pass_token: otp });
        if (!instructor) {
            throw new NotFoundException('Invalid OTP');
        }

        if (!instructor.reset_pass_expires || instructor.reset_pass_expires < new Date()) {
            throw new UnauthorizedException('OTP has expired');
        }

        // Hash new password
        const hashedPassword = await this.hashService.hash(data.newPassword);

        // Update password and clear reset token
        instructor.password = hashedPassword;
        instructor.reset_pass_token = null;
        instructor.reset_pass_expires = null;
        await this.instructorRepository.save(instructor);

        return { message: 'Password has been reset successfully' };
    }

    async getCurrentUser(id: string): Promise<InstructorEntity> {
        const user = await this.instructorRepository.findOneBy({ id })
        if (!user) throw new NotFoundException('User not found')
        return user
    }


    async refreshToken(refreshToken: string, res: WrapperType<AbstractResponse>): Promise<LoginResponse> {
        const user = await this.validateRefreshToken(refreshToken);
        const accessToken = this.generateAccessToken(user);
        const newRefreshToken = await this.refreshTokenService.createRefreshToken(user);

        // Set cookies
        res.setCookie('access_token', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            expires: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
        });

        res.setCookie('refresh_token', newRefreshToken.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });

        return {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.name,
                role: user.role,
            }
        };
    }


    async logout(userId: string, res: WrapperType<AbstractResponse>): Promise<void> {
        try {
            // Clear cookies
            res.clearCookie('access_token', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax'
            });

            res.clearCookie('refresh_token', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax'
            });

            // Log the action
            this.logger.log(`Instructor ${userId} logged out successfully`);
        } catch (error) {
            this.logger.error(`Failed to process logout: ${error instanceof Error ? error.message : 'Unknown error'}`);
            throw new InternalServerErrorException('Failed to complete logout process');
        }
    }

    generateUserToken(user: InstructorEntity): string {
        const payload = this.jwtService.generateTokenPayload(user, TokenType.ACCESS, UserType.INSTRUCTOR)
        return this.jwtService.generateToken(payload, TokenType.ACCESS)
    }

    generateUserRefreshToken(user: InstructorEntity): string {
        const payload = this.jwtService.generateTokenPayload(user, TokenType.REFRESH, UserType.INSTRUCTOR)
        return this.jwtService.generateToken(payload, TokenType.REFRESH)
    }

    private async validateRefreshToken(refreshToken: string) {
        try {
            const result = await this.refreshTokenService.refreshAccessToken(refreshToken);
            const payload = this.jwtService.decode(result.accessToken) as any;

            const instructor = await this.instructorRepository.findOneBy({ id: payload.sub });
            if (!instructor) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            return instructor;
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    private generateAccessToken(user: InstructorEntity): string {
        const payload = this.jwtService.generateTokenPayload(
            user,
            TokenType.ACCESS,
            UserType.INSTRUCTOR
        );
        return this.jwtService.generateToken(payload, TokenType.ACCESS);
    }
}       

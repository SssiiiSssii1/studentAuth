import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@common/services/jwt.service'
import { CustomConfigService } from '@common/config/config.service'
import { AbstractResponse } from '@common/helpers/nest.helper'
import { EmailService } from '@common/services/email.service'
import { HashService } from '@common/services/hashing.service'
import { AdminService } from '@modules/admin/services/admin.service'
import { AdminEntity } from '@modules/admin/entities/admin.entity'
import { RefreshTokenService } from '@modules/refresh-token/services/refreshToken.service'
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO'
import { ChangePassword } from '../dtos/changePassword.DTO'
import { ForgetPasswordDTO } from '../dtos/forgetPasswordDTO.DTO'
import { LoginDTO } from '../dtos/login.DTO'
import { RequestPasswordResetOtpDto, ResetPasswordWithOtpDto } from '../dtos/reset-password-otp.dto'

export interface LoginResponse {
    accessToken: string
    user: {
        id: string
        email: string
        fullName: string
        role: string
    }
}

@Injectable()
export class AuthService {
    constructor(
        private adminService: AdminService,
        private jwtService: JwtService,
        private refreshTokenS: RefreshTokenService,
        private readonly hashService: HashService,
        private readonly emailService: EmailService,
        private readonly configService: CustomConfigService,
    ) { }

    async login(loginDto: LoginDTO, res: AbstractResponse): Promise<LoginResponse> {
        const target = await this.adminService.findByEmail(loginDto.email)
        const isMatch = await this.hashService.compare(loginDto.password, target?.password ?? '')

        if (!target || !isMatch) {
            throw new UnauthorizedException('Invalid credentials')
        }

        const accessToken = this.generateUserToken(target)
        const refreshToken = this.generateUserRefreshToken(target)

        this.setTokenCookies(res, accessToken, refreshToken)

        return {
            accessToken,
            user: {
                id: target.id,
                email: target.email,
                fullName: target.fullName,
                role: target.role,
            },
        }
    }

    async refreshToken(oldRefreshToken: string, res: AbstractResponse): Promise<LoginResponse> {
        try {
            const tokens = await this.refreshTokenS.refreshAccessToken(oldRefreshToken)

            // Get user info from the new access token
            const payload = this.jwtService.decode(tokens.accessToken) as any
            const user = await this.adminService.findOneBy({ id: payload.sub })

            this.setTokenCookies(res, tokens.accessToken, tokens.refreshToken)

            return {
                accessToken: tokens.accessToken,
                user: {
                    id: user.id,
                    email: user.email,
                    fullName: user.fullName,
                    role: user.role,
                },
            }
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token')
        }
    }

    async logout(userId: string, res: AbstractResponse): Promise<void> {
        this.clearTokenCookies(res)
    }

    async getCurrentUser(id: string): Promise<AdminEntity> {
        const user = await this.adminService.findOneBy({ id })
        if (!user) throw new NotFoundException('User not found')
        return user
    }

    async changePassword(email: string, data: ChangePassword) {
        const admin = await this.adminService.findByEmail(email)
        if (!admin) throw new UnauthorizedException({ message: 'Admin not found' })

        const isMatch = await this.hashService.compare(data.oldPass, admin.password)
        if (!isMatch) throw new UnauthorizedException({ message: 'Wrong old password' })
        if (data.confirmNewPass !== data.newPass)
            throw new BadRequestException({ message: 'New password and confirmation do not match' })

        const hashed = await this.hashService.hash(data.newPass)

        return await this.adminService.updateBy({ email }, { password: hashed })
    }

    async changeEmail(currentEmail: string, data: ChangeEmailDTO): Promise<{ message: string }> {
        const isExist = await this.adminService.findByEmail(data.newEmail)
        if (isExist) throw new ConflictException('Email already exists')

        const admin = await this.adminService.findByEmail(currentEmail)
        if (!admin) throw new NotFoundException('Admin not found')

        if (data.confirmNewEmail !== data.newEmail)
            throw new BadRequestException({ message: 'New Email and confirmation do not match' })

        await this.adminService.updateBy({ email: currentEmail }, { email: data.newEmail })

        return { message: 'Email updated successfully' }
    }

    async requestPasswordResetOtp(data: RequestPasswordResetOtpDto): Promise<{ message: string }> {
        const admin = await this.adminService.findByEmail(data.email)
        if (!admin) throw new NotFoundException('Admin not found')

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString()
        const expires = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

        await this.adminService.updateBy(
            { email: data.email },
            {
                reset_pass_token: otp,
                reset_pass_expires: expires,
            },
        )

        await this.emailService.sendPasswordResetOtp(admin.email, admin.fullName, otp)

        return { message: 'OTP sent to your email' }
    }

    async resetPasswordWithOtp(data: ResetPasswordWithOtpDto): Promise<{ message: string }> {
        if (data.confirmNewPassword !== data.newPassword) {
            throw new BadRequestException({ message: 'New password and confirmation do not match' })
        }

        const admin = await this.adminService.findByResetToken(data.otp)

        if (!admin || !admin.reset_pass_expires || admin.reset_pass_expires < new Date()) {
            throw new UnauthorizedException({ message: 'Invalid or expired OTP' })
        }

        const hashed = await this.hashService.hash(data.newPassword)

        await this.adminService.updateBy(
            { id: admin.id },
            {
                password: hashed,
                reset_pass_token: null,
                reset_pass_expires: null,
            },
        )

        return { message: 'Password has been reset successfully' }
    }

    // Legacy method for backward compatibility
    async requestPasswordReset(email: string): Promise<{ message: string }> {
        return this.requestPasswordResetOtp({ email })
    }

    // Legacy method for backward compatibility
    async resetPassword(token: string, body: ForgetPasswordDTO): Promise<{ message: string }> {
        return this.resetPasswordWithOtp({
            otp: token,
            newPassword: body.newPassword,
            confirmNewPassword: body.confirmNewPassword,
        })
    }

    async validatePassword(email: string, guess: string): Promise<{ message: string }> {
        const admin = await this.adminService.findByEmail(email)
        if (!admin) throw new UnauthorizedException({ message: 'User not found' })

        const isMatch = await this.hashService.compare(guess, admin.password)
        if (!isMatch) throw new UnauthorizedException({ message: 'Invalid password' })

        return { message: 'Password is correct' }
    }

    private setTokenCookies(res: AbstractResponse, accessToken: string, refreshToken: string): void {
        const isProduction = this.configService.get('NODE_ENV') === 'production'

        res.setCookie('accessToken', accessToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000, // 15 minutes
        })

        res.setCookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        })
    }

    private clearTokenCookies(res: AbstractResponse): void {
        const isProduction = this.configService.get('NODE_ENV') === 'production'

        res.clearCookie('accessToken', {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'strict',
        })

        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'strict',
        })
    }

    generateUserToken(user: AdminEntity): string {
        const payload = this.jwtService.generateTokenPayload(user, 'access')
        return this.jwtService.generateToken(payload, 'access')
    }

    generateUserRefreshToken(user: AdminEntity): string {
        const payload = this.jwtService.generateTokenPayload(user, 'refresh')
        return this.jwtService.generateToken(payload, 'refresh')
    }
}

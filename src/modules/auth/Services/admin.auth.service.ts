import { CustomConfigService } from '@common/config/config.service'
import { AbstractResponse } from '@common/helpers/nest.helper'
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
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common'
import { randomBytes } from 'crypto'
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO'
import { ChangePassword } from '../dtos/changePassword.DTO'
import { LoginDTO } from '../dtos/login.DTO'
import { RequestPasswordResetOtpDto, ResetPasswordDto } from '../dtos/reset-password-otp.dto'

export interface LoginResponse {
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
        const target = await this.adminService.findOneBy({ email: loginDto.email })
        const isMatch = await this.hashService.compare(loginDto.password, target.password)

        if (!isMatch) {
            throw new UnauthorizedException('Invalid credentials')
        }

        const accessToken = this.generateUserToken(target)
        const refreshToken = this.generateUserRefreshToken(target)

        this.setTokenCookies(res, accessToken, refreshToken)

        return {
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
        const admin = await this.adminService.findOneBy({ email })

        const isMatch = await this.hashService.compare(data.oldPass, admin.password)
        if (!isMatch) throw new UnauthorizedException({ message: 'Wrong old password' })
        if (data.confirmNewPass !== data.newPass)
            throw new BadRequestException({ message: 'New password and confirmation do not match' })

        const hashed = await this.hashService.hash(data.newPass)

        return await this.adminService.updateBy({ email }, { password: hashed })
    }

    async changeEmail(currentEmail: string, data: ChangeEmailDTO): Promise<{ message: string }> {
        if (data.confirmNewEmail !== data.newEmail) {
            throw new BadRequestException({ message: 'New Email and confirmation do not match' })
        }

        // Skip if trying to change to same email
        if (currentEmail === data.newEmail) {
            return { message: 'Email updated successfully' }
        }

        const isExist = await this.adminService.findOneWithoutThrowingError({ email: data.newEmail })
        if (isExist) throw new ConflictException('Email already exists')

        await this.adminService.updateBy({ email: currentEmail }, { email: data.newEmail })

        return { message: 'Email updated successfully' }
    }

    async requestPasswordResetOtp(
        data: RequestPasswordResetOtpDto,
        origin?: string,
    ): Promise<{ message: string }> {
        const admin = await this.adminService.findOneBy({ email: data.email })
        const randomNum = parseInt(randomBytes(4).toString('hex'), 16)
        const otp = (100000 + (randomNum % 900000)).toString()
        const expires = new Date(Date.now() + 10 * 60 * 1000)

        await this.adminService.updateBy(
            { email: data.email },
            {
                reset_pass_token: otp,
                reset_pass_expires: expires,
            },
        )

        // Generate reset URL with OTP in query string  
        const baseUrl = origin || 'http://localhost:3000'
        const resetUrl = `${baseUrl}/auth/reset-password?otp=${otp}`

        await this.emailService.sendPasswordResetOtp(admin.email, admin.fullName, otp, resetUrl)

        return { message: 'OTP sent to your email' }
    }

    async resetPasswordWithOtp(data: ResetPasswordDto, otp: string): Promise<{ message: string }> {
        if (data.confirmNewPassword !== data.newPassword) {
            throw new BadRequestException({ message: 'New password and confirmation do not match' })
        }

        const admin = await this.adminService.findOneBy({ reset_pass_token: otp })

        if (!admin.reset_pass_expires || admin.reset_pass_expires < new Date()) {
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



    async validatePassword(email: string, guess: string): Promise<{ message: string }> {
        const admin = await this.adminService.findOneBy({ email })

        const isMatch = await this.hashService.compare(guess, admin.password)
        if (!isMatch) throw new UnauthorizedException({ message: 'Invalid password' })

        return { message: 'Password is correct' }
    }

    private setTokenCookies(res: AbstractResponse, accessToken: string, refreshToken: string): void {
        const isProduction = this.configService.get('NODE_ENV') === 'production'
        const isDevelopment = this.configService.get('APP_ENV') === 'DEV'

        // In development, use 'lax' for cross-origin support
        // In production, use 'none' for cross-origin or 'strict' for same-origin
        const sameSitePolicy = isDevelopment ? 'lax' : (isProduction ? 'none' : 'lax')

        const cookieOptions = {
            httpOnly: true,
            secure: isProduction, // Only secure in production (HTTPS)
            sameSite: sameSitePolicy as 'strict' | 'lax' | 'none',
        }

        res.setCookie('accessToken', accessToken, {
            ...cookieOptions,
            maxAge: 15 * 60 * 1000, // 15 minutes
        })

        res.setCookie('refreshToken', refreshToken, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        })
    }

    private clearTokenCookies(res: AbstractResponse): void {
        const isProduction = this.configService.get('NODE_ENV') === 'production'
        const isDevelopment = this.configService.get('APP_ENV') === 'DEV'

        const sameSitePolicy = isDevelopment ? 'lax' : (isProduction ? 'none' : 'lax')

        const cookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: sameSitePolicy as 'strict' | 'lax' | 'none',
        }

        res.clearCookie('accessToken', cookieOptions)
        res.clearCookie('refreshToken', cookieOptions)
    }

    generateUserToken(user: AdminEntity): string {
        const payload = this.jwtService.generateTokenPayload(user, TokenType.ACCESS, UserType.ADMIN)
        return this.jwtService.generateToken(payload, TokenType.ACCESS)
    }

    generateUserRefreshToken(user: AdminEntity): string {
        const payload = this.jwtService.generateTokenPayload(user, TokenType.REFRESH, UserType.ADMIN)
        return this.jwtService.generateToken(payload, TokenType.REFRESH)
    }
}

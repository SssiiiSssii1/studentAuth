import { CustomConfigService } from '@common/config/config.service'
import { AbstractResponse } from '@common/helpers/nest.helper'
import { EmailService } from '@common/services/email.service'
import { HashService } from '@common/services/hashing.service'
import { JwtService } from '@common/services/jwt.service'
import { TokenType } from '@common/types/token.type'
import { RefreshTokenService } from '@modules/refresh-token/services/refreshToken.service'
import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common'
import { ManagementEntity } from '@src/modules/management/entities/management.entity'
import { ManagementService } from '@src/modules/management/services/management.service'
import { randomBytes } from 'crypto'
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO'
import { ChangePassword } from '../dtos/changePassword.DTO'
import { LoginDTO } from '../dtos/login.DTO'
import { RequestPasswordResetOtpDto, ResetPasswordDto } from '../dtos/reset-password-otp.dto'

export interface LoginResponse {
    user: {
        accessToken: string
        id: string
        email: string
        fullName: string
        role: string
    }
}

@Injectable()
export class AuthService {
    constructor(
        private jwtService: JwtService,
        private refreshTokenService: RefreshTokenService,
        private readonly hashService: HashService,
        private readonly emailService: EmailService,
        private readonly configService: CustomConfigService,
        private readonly managementService: ManagementService,
    ) { }

    async login(loginDto: LoginDTO, res: AbstractResponse): Promise<LoginResponse> {
        const target = await this.managementService.findOneByOrNull({ email: loginDto.email })

        if (!target) {
            throw new UnauthorizedException('Invalid credentials')
        }

        if (!target.isActive) {
            throw new UnauthorizedException('Account is not active')
        }

        const isMatch = await this.hashService.compare(loginDto.password, target.password)

        if (!isMatch) {
            throw new UnauthorizedException('Invalid credentials')
        }

        const accessToken = this.generateUserAccessToken(target)
        const refreshTokenEntity = await this.refreshTokenService.createRefreshToken(target)

        this.setTokenCookies(res, accessToken, refreshTokenEntity.token)

        return {
            user: {
                accessToken: accessToken,
                id: target.id,
                email: target.email,
                fullName: target.name,
                role: target.role,
            },
        }
    }

    async refreshToken(oldRefreshToken: string, res: AbstractResponse): Promise<LoginResponse> {
        try {
            const tokens = await this.refreshTokenService.refreshAccessToken(oldRefreshToken)

            // Get user info from the new access token
            const payload = this.jwtService.decode(tokens.accessToken)
            const user = await this.managementService.findOneBy({ id: payload.sub })

            this.setTokenCookies(res, tokens.accessToken, tokens.refreshToken)

            return {
                user: {
                    accessToken: tokens.accessToken,
                    id: user.id,
                    email: user.email,
                    fullName: user.name,
                    role: user.role,
                },
            }
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token')
        }
    }

    async logout(userId: string, res: AbstractResponse): Promise<void> {
        await this.refreshTokenService.revokeAllUserTokens(userId)
        this.clearTokenCookies(res)
    }

    async getCurrentUser(id: string): Promise<ManagementEntity> {
        return await this.managementService.findOneBy({ email: id })
    }

    async changePassword(email: string, data: ChangePassword) {
        const user = await this.managementService.findOneBy({ email })

        const isMatch = await this.hashService.compare(data.oldPass, user.password)
        if (!isMatch) throw new UnauthorizedException({ message: 'Wrong old password' })
        if (data.confirmNewPass !== data.newPass)
            throw new BadRequestException({ message: 'New password and confirmation do not match' })

        const hashed = await this.hashService.hash(data.newPass)

        return await this.managementService.updateBy({ email }, { password: hashed })
    }

    async changeEmail(currentEmail: string, data: ChangeEmailDTO): Promise<{ message: string }> {
        if (data.confirmNewEmail !== data.newEmail) {
            throw new BadRequestException({ message: 'New Email and confirmation do not match' })
        }

        // Skip if trying to change to same email
        if (currentEmail === data.newEmail) {
            return { message: 'Email updated successfully' }
        }

        const isExist = await this.managementService.findOneByOrNull({ email: data.newEmail })
        if (isExist) throw new ConflictException('Email already exists')

        await this.managementService.updateBy({ email: currentEmail }, { email: data.newEmail })

        return { message: 'Email updated successfully' }
    }

    async requestPasswordResetOtp(
        data: RequestPasswordResetOtpDto,
        origin?: string,
    ): Promise<{ message: string }> {
        const user = await this.managementService.findOneByOrNull({ email: data.email })

        if (!user) {
            throw new NotFoundException('User not found')
        }
        const randomNum = parseInt(randomBytes(4).toString('hex'), 16)
        const otp = (100000 + (randomNum % 900000)).toString()
        const expires = new Date(Date.now() + 10 * 60 * 1000)

        await this.managementService.updateBy(
            { email: data.email },
            {
                reset_pass_token: otp,
                reset_pass_expires: expires,
            },
        )

        // Generate reset URL with OTP in query string
        const baseUrl = origin || 'http://localhost:3000'
        const resetUrl = `${baseUrl}/auth/reset-password?otp=${otp}`

        await this.emailService.sendPasswordResetOtp(user.email, user.name, otp, resetUrl)

        return { message: 'OTP sent to your email' }
    }

    async resetPasswordWithOtp(data: ResetPasswordDto, otp: string): Promise<{ message: string }> {
        if (data.confirmNewPassword !== data.newPassword) {
            throw new BadRequestException({ message: 'New password and confirmation do not match' })
        }

        const admin = await this.managementService.findOneByOrNull({ reset_pass_token: otp })

        if (!admin) {
            throw new UnauthorizedException({ message: 'Invalid or expired OTP' })
        }

        if (!admin.reset_pass_expires || admin.reset_pass_expires < new Date()) {
            throw new UnauthorizedException({ message: 'Invalid or expired OTP' })
        }

        const hashed = await this.hashService.hash(data.newPassword)

        await this.managementService.updateBy(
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
        const user = await this.managementService.findOneByOrNull({ email })

        if (!user) {
            throw new UnauthorizedException({ message: 'Invalid credentials' })
        }

        const isMatch = await this.hashService.compare(guess, user.password)
        if (!isMatch) throw new UnauthorizedException({ message: 'Invalid credentials' })

        return { message: 'Password is correct' }
    }

    private setTokenCookies(res: AbstractResponse, accessToken: string, refreshToken: string): void {
        const cookieOptions = {
            httpOnly: true,
            secure: true,
            sameSite: 'none' as const,
            domain: this.configService.getCookiesDomain(),
            path: '/',
        }

        res.setCookie('accessToken', accessToken, {
            ...cookieOptions,
            maxAge: this.configService.getAccessTokenExpiryMs(),
        })

        res.setCookie('refreshToken', refreshToken, {
            ...cookieOptions,
            maxAge: this.configService.getRefreshTokenExpiryMs(),
        })
    }

    private clearTokenCookies(res: AbstractResponse): void {
        const cookieOptions = {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            domain: this.configService.getCookiesDomain(),
        }

        res.clearCookie('accessToken', cookieOptions)
        res.clearCookie('refreshToken', cookieOptions)
    }

    generateUserAccessToken(user: ManagementEntity): string {
        const payload = this.jwtService.generateTokenPayload(user, TokenType.ACCESS, user.role)
        return this.jwtService.generateToken(payload, TokenType.ACCESS)
    }

    // Alias method for tests compatibility
    async resetPassword(data: ResetPasswordDto & { token: string }): Promise<{ message: string }> {
        return await this.resetPasswordWithOtp(data, data.token)
    }

    // Alias method for tests compatibility  
    async refreshAccessToken(refreshToken: string, res: AbstractResponse): Promise<LoginResponse> {
        return await this.refreshToken(refreshToken, res)
    }
}

import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from "@nestjs/common";
import { StudentService } from "@src/modules/students/services/student.service";
import { JwtService } from "@src/common/services/jwt.service";
import { HashService } from "@src/common/services/hashing.service";
import { RefreshTokenService } from "@src/modules/refresh-token/services/refreshToken.service";
import { LoginDTO } from "../dtos/login.DTO";
import { AbstractResponse } from "@src/common/helpers/nest.helper";
import { StudentEntity } from "@src/modules/students/entities/student.entity";
import { TokenType } from '@src/common/types/token.type'
import { Role } from "@src/common/enums/role.enum";
import { CustomConfigService } from '@common/config/config.service'
import { GoogleOAuthService } from "./google-oauth.service";
import { FacebookOAuthService } from "./facebook-oauth.service";
// Define LoginResponse locally for student auth
export interface LoginResponse {
    user: {
        accessToken: string
        id: string
        email: string
        fullName: string
        role: string
    }
}
import { randomBytes } from 'crypto';
import { EmailService } from "@src/common/services/email.service";

@Injectable()
export class StudentAuthService {
    constructor(
        private readonly studentService: StudentService,
        private jwtService: JwtService,
        private refreshTokenService: RefreshTokenService,
        private readonly hashService: HashService,
        private readonly configService: CustomConfigService,
        private readonly emailService: EmailService,
        private readonly googleOAuthService: GoogleOAuthService,
        private readonly facebookOAuthService: FacebookOAuthService,
    ) { }

    async signup(signupDto: { name: string; email: string; password: string; confirmPassword: string }, res: AbstractResponse): Promise<LoginResponse & { message: string }> {
        // Check if passwords match
        if (signupDto.password !== signupDto.confirmPassword) {
            throw new BadRequestException({ message: 'Password and confirmation do not match' })
        }

        // Check if student already exists
        const existingStudent = await this.studentService.findOneByOrNull({ email: signupDto.email })
        if (existingStudent) {
            throw new BadRequestException({ message: 'Student with this email already exists' })
        }

        // Hash password
        const hashedPassword = await this.hashService.hash(signupDto.password)

        // Create new student
        const newStudent = await this.studentService.create({
            name: signupDto.name,
            email: signupDto.email,
            password: hashedPassword,
            email_verified: false, // Default to false, can be verified later
        })

        // Generate tokens
        const accessToken = this.generateUserAccessToken(newStudent)
        const refreshTokenEntity = await this.refreshTokenService.createRefreshToken(newStudent)

        // Set cookies
        this.setTokenCookies(res, accessToken, refreshTokenEntity.token)

        return {
            user: {
                accessToken: accessToken,
                id: newStudent.id,
                email: newStudent.email,
                fullName: newStudent.name,
                role: Role.STUDENT,
            },
            message: 'Student registered successfully'
        }
    }

    async login(loginDto: LoginDTO, res: AbstractResponse): Promise<LoginResponse> {
        const target = await this.studentService.findOneByOrNull({ email: loginDto.email })

        if (!target) {
            throw new UnauthorizedException('Invalid credentials')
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
                role: Role.STUDENT,
            },
        }
    }

    async refreshToken(oldRefreshToken: string, res: AbstractResponse): Promise<LoginResponse> {
        try {
            const tokens = await this.refreshTokenService.refreshAccessToken(oldRefreshToken)

            // Get user info from the new access token
            const payload = this.jwtService.decode(tokens.accessToken)
            const user = await this.studentService.findOneByOrNull({ id: payload.sub })

            if (!user) {
                throw new UnauthorizedException('User not found')
            }

            this.setTokenCookies(res, tokens.accessToken, tokens.refreshToken)

            return {
                user: {
                    accessToken: tokens.accessToken,
                    id: user.id,
                    email: user.email,
                    fullName: user.name,
                    role: Role.STUDENT,
                },
            }
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token')
        }
    }

    async logout(refreshToken: string, res: AbstractResponse): Promise<void> {
        // Get user ID from refresh token
        const storedToken = await this.refreshTokenService.findByToken(refreshToken)
        if (storedToken) {
            await this.refreshTokenService.revokeAllUserTokens(storedToken.user_id)
        }
        this.clearTokenCookies(res)
    }

    async getCurrentUser(id: string): Promise<StudentEntity> {
        const user = await this.studentService.findOneByOrNull({ id })
        if (!user) {
            throw new NotFoundException('User not found')
        }
        return user
    }

    async changePassword(email: string, data: { oldPassword: string; newPassword: string; confirmNewPassword: string }) {
        const user = await this.studentService.findOneByOrNull({ email })

        if (!user) {
            throw new NotFoundException({ message: 'User not found' })
        }

        const isMatch = await this.hashService.compare(data.oldPassword, user.password)
        if (!isMatch) throw new UnauthorizedException({ message: 'Wrong old password' })
        if (data.confirmNewPassword !== data.newPassword)
            throw new BadRequestException({ message: 'New password and confirmation do not match' })

        const hashed = await this.hashService.hash(data.newPassword)

        return await this.studentService.updateBy({ email }, { password: hashed })
    }

    async requestPasswordResetOtp(
        data: { email: string },
        origin?: string,
    ): Promise<{ message: string }> {
        const user = await this.studentService.findOneByOrNull({ email: data.email })
        if (!user) {
            throw new NotFoundException('User not found')
        }

        console.log(user)
        const randomNum = parseInt(randomBytes(4).toString('hex'), 16)
        const otp = (100000 + (randomNum % 900000)).toString()
        const expires = new Date(Date.now() + 10 * 60 * 1000)

        await this.studentService.updateBy(
            { id: user.id },
            {
                reset_password_token: otp,
                reset_password_expires: expires,
            },
        )


        // Generate reset URL with OTP in query string
        const baseUrl = origin || 'http://localhost:3000'
        const resetUrl = `${baseUrl}/student/auth/reset-password?otp=${otp}`

        await this.emailService.sendPasswordResetOtp(user.email, user.name, otp, resetUrl)

        return { message: 'OTP sent to your email' }
    }

    async resetPasswordWithOtp(data: { newPassword: string; confirmNewPassword: string }, otp: string): Promise<{ message: string }> {
        if (data.confirmNewPassword !== data.newPassword) {
            throw new BadRequestException({ message: 'New password and confirmation do not match' })
        }

        const student = await this.studentService.findOneByOrNull({ reset_password_token: otp })

        if (!student) {
            throw new UnauthorizedException({ message: 'Invalid or expired OTP' })
        }

        if (!student.reset_password_expires || student.reset_password_expires < new Date()) {
            throw new UnauthorizedException({ message: 'Invalid or expired OTP' })
        }

        const hashed = await this.hashService.hash(data.newPassword)

        await this.studentService.updateBy(
            { id: student.id },
            {
                password: hashed,
                reset_password_token: undefined,
                reset_password_expires: undefined,
            },
        )

        return { message: 'Password has been reset successfully' }
    }

    async validatePassword(email: string, guess: string): Promise<{ message: string }> {
        const user = await this.studentService.findOneByOrNull({ email })

        if (!user) {
            throw new UnauthorizedException({ message: 'Invalid credentials' })
        }

        const isMatch = await this.hashService.compare(guess, user.password)
        if (!isMatch) throw new UnauthorizedException({ message: 'Password is correct' })

        return { message: 'Password is correct' }
    }

    generateUserAccessToken(user: StudentEntity): string {
        const payload = this.jwtService.generateTokenPayload(user, TokenType.ACCESS, Role.STUDENT)
        return this.jwtService.generateToken(payload, TokenType.ACCESS)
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

    async googleSignup(code: string, redirect_uri: string, res: AbstractResponse): Promise<LoginResponse & { message: string }> {
        // Authenticate with Google
        const socialUser = await this.googleOAuthService.authenticate(code, redirect_uri)

        // Check if student already exists with this email
        let student = await this.studentService.findOneByOrNull({ email: socialUser.email })

        if (student) {
            // Student exists, check if it's a social account
            if (student.social_provider === 'google' && student.social_id === socialUser.id) {
                // Same Google account, proceed with login
            } else {
                // Email exists but with different provider or regular account
                throw new BadRequestException({ message: 'Email already exists with different authentication method' })
            }
        } else {
            // Create new student with Google info
            student = await this.studentService.create({
                name: socialUser.name,
                email: socialUser.email,
                password: '', // Empty password for social accounts
                email_verified: true, // Google verifies emails
                social_provider: 'google',
                social_id: socialUser.id,
            })
        }

        // Generate tokens
        const accessToken = this.generateUserAccessToken(student)
        const refreshTokenEntity = await this.refreshTokenService.createRefreshToken(student)

        // Set cookies
        this.setTokenCookies(res, accessToken, refreshTokenEntity.token)

        return {
            user: {
                accessToken: accessToken,
                id: student.id,
                email: student.email,
                fullName: student.name,
                role: Role.STUDENT,
            },
            message: 'Google signup successful'
        }
    }

    async facebookSignup(code: string, redirect_uri: string, res: AbstractResponse): Promise<LoginResponse & { message: string }> {
        // Authenticate with Facebook
        const socialUser = await this.facebookOAuthService.authenticate(code, redirect_uri)

        // Check if student already exists with this email
        let student = await this.studentService.findOneByOrNull({ email: socialUser.email })

        if (student) {
            // Student exists, check if it's a social account
            if (student.social_provider === 'facebook' && student.social_id === socialUser.id) {
                // Same Facebook account, proceed with login
            } else {
                // Email exists but with different provider or regular account
                throw new BadRequestException({ message: 'Email already exists with different authentication method' })
            }
        } else {
            // Create new student with Facebook info
            student = await this.studentService.create({
                name: socialUser.name,
                email: socialUser.email,
                password: '', // Empty password for social accounts
                email_verified: true, // Facebook verifies emails
                social_provider: 'facebook',
                social_id: socialUser.id,
            })
        }

        // Generate tokens
        const accessToken = this.generateUserAccessToken(student)
        const refreshTokenEntity = await this.refreshTokenService.createRefreshToken(student)

        // Set cookies
        this.setTokenCookies(res, accessToken, refreshTokenEntity.token)

        return {
            user: {
                accessToken: accessToken,
                id: student.id,
                email: student.email,
                fullName: student.name,
                role: Role.STUDENT,
            },
            message: 'Facebook signup successful'
        }
    }

    async googleLogin(code: string, redirect_uri: string, res: AbstractResponse): Promise<LoginResponse & { message: string }> {
        // Authenticate with Google
        const socialUser = await this.googleOAuthService.authenticate(code, redirect_uri)

        // Check if student already exists with this email
        const student = await this.studentService.findOneByOrNull({ email: socialUser.email })

        if (!student) {
            throw new BadRequestException({ message: 'No account found with this email. Please sign up first.' })
        }

        // Check if it's a Google account
        if (student.social_provider !== 'google' || student.social_id !== socialUser.id) {
            throw new BadRequestException({ message: 'Email exists with different authentication method' })
        }

        // Generate tokens
        const accessToken = this.generateUserAccessToken(student)
        const refreshTokenEntity = await this.refreshTokenService.createRefreshToken(student)

        // Set cookies
        this.setTokenCookies(res, accessToken, refreshTokenEntity.token)

        return {
            user: {
                accessToken: accessToken,
                id: student.id,
                email: student.email,
                fullName: student.name,
                role: Role.STUDENT,
            },
            message: 'Google login successful'
        }
    }

    async facebookLogin(code: string, redirect_uri: string, res: AbstractResponse): Promise<LoginResponse & { message: string }> {
        // Authenticate with Facebook
        const socialUser = await this.facebookOAuthService.authenticate(code, redirect_uri)

        // Check if student already exists with this email
        const student = await this.studentService.findOneByOrNull({ email: socialUser.email })

        if (!student) {
            throw new BadRequestException({ message: 'No account found with this email. Please sign up first.' })
        }

        // Check if it's a Facebook account
        if (student.social_provider !== 'facebook' || student.social_id !== socialUser.id) {
            throw new BadRequestException({ message: 'Email exists with different authentication method' })
        }

        // Generate tokens
        const accessToken = this.generateUserAccessToken(student)
        const refreshTokenEntity = await this.refreshTokenService.createRefreshToken(student)

        // Set cookies
        this.setTokenCookies(res, accessToken, refreshTokenEntity.token)

        return {
            user: {
                accessToken: accessToken,
                id: student.id,
                email: student.email,
                fullName: student.name,
                role: Role.STUDENT,
            },
            message: 'Facebook login successful'
        }
    }
}
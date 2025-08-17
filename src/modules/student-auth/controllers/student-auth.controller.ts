import { GetCurrentUser, GetCurrentUserId, GetRefreshToken, Public } from '@common/decorators'
import { RefreshTokenGuard } from '@common/guards/refresh-token.guard'
import { AbstractResponse, GenericResponse } from '@common/helpers/nest.helper'
import { ApiGetResponse, SmartResponse } from '@common/smart-docs'
import { ServerRequest, TokenPayloadDto } from '@common/types'
import { WrapperType } from '@common/types/wrapper.type'
import {
    BadRequestException,
    Body,
    Controller,
    Get,
    HttpCode,
    Patch,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger'
import { StudentAuthService, LoginResponse } from '../services/student-auth'
import { LoginDTO, StudentChangePasswordDto, StudentRequestPasswordResetDto, StudentResetPasswordDto, StudentCurrentUserDto, StudentLoginResponseSchema, StudentSignupDto, StudentSignupResponseSchema, GoogleCallbackDto, FacebookCallbackDto } from '../dtos'
import { MessageResponseSchema } from '@common/smart-docs'

@ApiTags('Student Authentication')
@Controller('student/auth')
export class StudentAuthController {
    constructor(private studentAuthService: StudentAuthService) { }

    @Public()
    @HttpCode(201)
    @Post('signup')
    @ApiOperation({
        summary: 'Student signup',
        description: 'Register a new student account with name, email, and password',
    })
    @ApiBody({ type: StudentSignupDto })
    @SmartResponse({
        success: StudentSignupResponseSchema,
        successDescription: 'Student registered successfully - tokens are set as secure httpOnly cookies',
        errors: [
            { status: 400, description: 'Password confirmation does not match or email already exists' },
        ],
        includeCommonErrors: false,
    })
    async signup(
        @Body() signupDto: StudentSignupDto,
        @GenericResponse() res: WrapperType<AbstractResponse>,
    ): Promise<LoginResponse & { message: string }> {
        return this.studentAuthService.signup(signupDto, res)
    }

    @Public()
    @HttpCode(200)
    @Post('login')
    @ApiOperation({
        summary: 'Student login',
        description: 'Authenticate student with email and password, returns tokens via cookies',
    })
    @SmartResponse({
        success: StudentLoginResponseSchema,
        successDescription: 'Successfully logged in - tokens are set as secure httpOnly cookies',
        errors: [{ status: 401, description: 'Invalid credentials' }],
        includeCommonErrors: false,
    })
    async login(
        @Body() loginDto: LoginDTO,
        @GenericResponse() res: WrapperType<AbstractResponse>,
    ): Promise<LoginResponse> {
        return this.studentAuthService.login(loginDto, res)
    }

    @Public()
    @UseGuards(RefreshTokenGuard)
    @HttpCode(200)
    @Post('refresh-token')
    @ApiOperation({
        summary: 'Refresh student access token',
        description: 'Generate new access and refresh tokens using a valid refresh token',
    })
    @SmartResponse({
        success: StudentLoginResponseSchema,
        successDescription:
            'Tokens refreshed successfully - new tokens are set as secure httpOnly cookies',
        errors: [{ status: 401, description: 'Invalid or expired refresh token' }],
        includeCommonErrors: false,
    })
    async refreshAccessToken(
        @GetRefreshToken() refreshToken: string,
        @GenericResponse() res: WrapperType<AbstractResponse>,
    ): Promise<LoginResponse> {
        return this.studentAuthService.refreshToken(refreshToken, res)
    }

    @Public()
    @UseGuards(RefreshTokenGuard)
    @HttpCode(200)
    @Post('logout')
    @ApiOperation({
        summary: 'Student logout',
        description: 'Revoke refresh token and clear authentication cookies',
    })
    @SmartResponse({
        success: MessageResponseSchema,
        successDescription: 'Successfully logged out',
        includeCommonErrors: false,
    })
    async logout(
        @GetRefreshToken() refreshToken: string,
        @GenericResponse() res: WrapperType<AbstractResponse>,
    ): Promise<{ message: string }> {
        await this.studentAuthService.logout(refreshToken, res)
        return { message: 'Logged out successfully' }
    }

    @ApiBearerAuth()
    @Patch('change-password')
    @ApiOperation({
        summary: 'Change student password',
        description: "Change the current student's password",
    })
    @SmartResponse({
        success: MessageResponseSchema,
        successDescription: 'Password changed successfully',
        errors: [{ status: 401, description: 'Invalid old password' }],
        includeCommonErrors: true,
    })
    async changePassword(@GetCurrentUser() user: TokenPayloadDto, @Body() data: StudentChangePasswordDto) {
        await this.studentAuthService.changePassword(user.email, data)
        return { message: 'Password updated successfully' }
    }

    @Public()
    @Post('forgot-password')
    @ApiOperation({
        summary: 'Request student password reset link',
        description:
            'Send a password reset OTP to email. The frontend URL is automatically detected from browser headers.',
    })
    @SmartResponse({
        success: MessageResponseSchema,
        successDescription: 'OTP sent successfully',
        includeCommonErrors: true,
    })
    async requestPasswordResetOtp(
        @Body() data: StudentRequestPasswordResetDto,
        @Req() req: ServerRequest,
    ) {
        const origin = req.headers.origin
        const referer = req.headers.referer
        const baseUrl = origin || (referer ? new URL(referer).origin : undefined)
        return await this.studentAuthService.requestPasswordResetOtp(data, baseUrl)
    }

    @Public()
    @Post('reset-password')
    @ApiOperation({
        summary: 'Reset student password with OTP',
        description:
            'Reset password using the 6-digit OTP provided in the query string (from email link).',
    })
    @ApiQuery({
        name: 'otp',
        description: '6-digit OTP code from email link',
        example: '123456',
        required: true,
    })
    @SmartResponse({
        success: MessageResponseSchema,
        successDescription: 'Password reset successfully',
        errors: [
            { status: 401, description: 'Invalid or expired OTP' },
            { status: 400, description: 'Password confirmation does not match' },
        ],
        includeCommonErrors: false,
    })
    async resetPasswordWithOtp(@Body() data: StudentResetPasswordDto, @Query('otp') otp?: string) {
        if (!otp) {
            throw new BadRequestException('OTP is required in query string')
        }
        return await this.studentAuthService.resetPasswordWithOtp(data, otp)
    }

    @ApiBearerAuth()
    @Post('validate-password')
    @ApiOperation({
        summary: 'Validate student password',
        description: 'Validate if the provided password is correct for the current student',
    })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                password: { type: 'string', description: 'Password to validate' },
            },
            required: ['password'],
        },
    })
    @SmartResponse({
        success: MessageResponseSchema,
        successDescription: 'Password validation result',
        includeCommonErrors: true,
    })
    async validatePassword(
        @GetCurrentUser() user: TokenPayloadDto,
        @Body('password') password: string,
    ): Promise<{ message: string }> {
        return await this.studentAuthService.validatePassword(user.email, password)
    }

    @ApiBearerAuth()
    @Get('me')
    @ApiOperation({
        summary: 'Get current student',
        description: "Get the current authenticated student's information",
    })
    @ApiGetResponse(StudentCurrentUserDto, 'Current student information retrieved successfully')
    async getCurrentStudent(@GetCurrentUserId() userId: string): Promise<StudentCurrentUserDto> {
        const currentStudent = await this.studentAuthService.getCurrentUser(userId)
        return {
            id: currentStudent.id,
            email: currentStudent.email,
            fullName: currentStudent.name,
            role: 'student',
            emailVerified: currentStudent.email_verified,
        }
    }

    @Public()
    @Post('google/signup')
    @ApiOperation({
        summary: 'Google OAuth signup',
        description: 'Sign up or sign in with Google OAuth',
    })
    @ApiBody({ type: GoogleCallbackDto })
    @SmartResponse({
        success: StudentSignupResponseSchema,
        successDescription: 'Google signup successful - tokens are set as secure httpOnly cookies',
        errors: [
            { status: 400, description: 'Email already exists with different authentication method' },
        ],
        includeCommonErrors: false,
    })
    async googleSignup(
        @Body() data: GoogleCallbackDto,
        @GenericResponse() res: WrapperType<AbstractResponse>,
    ): Promise<LoginResponse & { message: string }> {
        const decodedCode = decodeURIComponent(data.code)
        return this.studentAuthService.googleSignup(decodedCode, data.redirect_uri, res)
    }

    @Public()
    @Post('facebook/signup')
    @ApiOperation({
        summary: 'Facebook OAuth signup',
        description: 'Sign up or sign in with Facebook OAuth',
    })
    @ApiBody({ type: FacebookCallbackDto })
    @SmartResponse({
        success: StudentSignupResponseSchema,
        successDescription: 'Facebook signup successful - tokens are set as secure httpOnly cookies',
        errors: [
            { status: 400, description: 'Email already exists with different authentication method' },
        ],
        includeCommonErrors: false,
    })
    async facebookSignup(
        @Body() data: FacebookCallbackDto,
        @GenericResponse() res: WrapperType<AbstractResponse>,
    ): Promise<LoginResponse & { message: string }> {
        return this.studentAuthService.facebookSignup(data.code, data.redirect_uri, res)
    }

    @Public()
    @Post('google/login')
    @ApiOperation({
        summary: 'Google OAuth login',
        description: 'Sign in with Google OAuth (existing account)',
    })
    @ApiBody({ type: GoogleCallbackDto })
    @SmartResponse({
        success: StudentSignupResponseSchema,
        successDescription: 'Google login successful - tokens are set as secure httpOnly cookies',
        errors: [
            { status: 400, description: 'Email already exists with different authentication method' },
        ],
        includeCommonErrors: false,
    })
    async googleLogin(
        @Body() data: GoogleCallbackDto,
        @GenericResponse() res: WrapperType<AbstractResponse>,
    ): Promise<LoginResponse & { message: string }> {
        const decodedCode = decodeURIComponent(data.code)
        return this.studentAuthService.googleLogin(decodedCode, data.redirect_uri, res)
    }

    @Public()
    @Post('facebook/login')
    @ApiOperation({
        summary: 'Facebook OAuth login',
        description: 'Sign in with Facebook OAuth (existing account)',
    })
    @ApiBody({ type: FacebookCallbackDto })
    @SmartResponse({
        success: StudentSignupResponseSchema,
        successDescription: 'Facebook login successful - tokens are set as secure httpOnly cookies',
        errors: [
            { status: 400, description: 'Email already exists with different authentication method' },
        ],
        includeCommonErrors: false,
    })
    async facebookLogin(
        @Body() data: FacebookCallbackDto,
        @GenericResponse() res: WrapperType<AbstractResponse>,
    ): Promise<LoginResponse & { message: string }> {
        return this.studentAuthService.facebookLogin(data.code, data.redirect_uri, res)
    }
}

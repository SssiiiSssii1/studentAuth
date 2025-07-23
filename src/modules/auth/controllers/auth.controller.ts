import { Body, Controller, Get, HttpCode, Patch, Post, Query, Req, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger'
import { GetCurrentUser, GetCurrentUserId } from '../../../common/decorators/CurrentUser.decorator'
import { Public } from '../../../common/decorators/Public.decorator'
import { AccessTokenGuard } from '../../../common/guards/access-token.guard'
import { RefreshTokenGuard } from '../../../common/guards/refresh-token.guard'
import { AbstractResponse, GenericResponse } from '../../../common/helpers/nest.helper'
import { TokenPayloadDto } from '../../../common/types/token.type'
import { WrapperType } from '../../../common/types/wrapper.type'
import { AuthService, LoginResponse } from '../Services/auth.service'
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO'
import { ChangePassword } from '../dtos/changePassword.DTO'
import { ForgetPasswordDTO } from '../dtos/forgetPasswordDTO.DTO'
import { LoginDTO } from '../dtos/login.DTO'
import { RequestPasswordResetOtpDto, ResetPasswordWithOtpDto } from '../dtos/reset-password-otp.dto'

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Public()
  @HttpCode(200)
  @Post('login')
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticate user with email and password, returns tokens via cookies',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully logged in',
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string' },
        user: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            fullName: { type: 'string' },
            role: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  async login(
    @Body() loginDto: LoginDTO,
    @GenericResponse() res: WrapperType<AbstractResponse>,
  ): Promise<LoginResponse> {
    return this.authService.login(loginDto, res)
  }

  @UseGuards(RefreshTokenGuard)
  @HttpCode(200)
  @Post('refresh-token')
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Generate new access and refresh tokens using a valid refresh token',
  })
  @ApiResponse({
    status: 200,
    description: 'Tokens refreshed successfully',
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string' },
        user: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            fullName: { type: 'string' },
            role: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired refresh token',
  })
  async refreshAccessToken(
    @Req() req: any,
    @GenericResponse() res: WrapperType<AbstractResponse>,
  ): Promise<LoginResponse> {
    const refreshToken = req.refreshToken // Set by RefreshTokenGuard
    return this.authService.refreshToken(refreshToken, res)
  }

  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @HttpCode(200)
  @Post('logout')
  @ApiOperation({
    summary: 'User logout',
    description: 'Clear authentication cookies',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully logged out',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Logged out successfully' },
      },
    },
  })
  async logout(
    @GetCurrentUserId() userId: string,
    @GenericResponse() res: WrapperType<AbstractResponse>,
  ): Promise<{ message: string }> {
    await this.authService.logout(userId, res)
    return { message: 'Logged out successfully' }
  }

  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @Patch('change-password')
  @ApiOperation({
    summary: 'Change password',
    description: "Change the current user's password",
  })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid old password',
  })
  async changePassword(@GetCurrentUser() user: TokenPayloadDto, @Body() data: ChangePassword) {
    await this.authService.changePassword(user.email, data)
    return { message: 'Password updated successfully' }
  }

  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @Patch('change-email')
  @ApiOperation({
    summary: 'Change email',
    description: "Change the current user's email address",
  })
  @ApiResponse({
    status: 200,
    description: 'Email changed successfully',
  })
  @ApiResponse({
    status: 409,
    description: 'Email already exists',
  })
  async changeEmail(@GetCurrentUser() user: TokenPayloadDto, @Body() data: ChangeEmailDTO) {
    return await this.authService.changeEmail(user.email, data)
  }

  @Public()
  @Post('request-password-reset-otp')
  @ApiOperation({
    summary: 'Request password reset OTP',
    description: 'Send 6-digit OTP to user email for password reset',
  })
  @ApiResponse({
    status: 200,
    description: 'OTP sent successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'OTP sent to your email' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async requestPasswordResetOtp(@Body() data: RequestPasswordResetOtpDto) {
    return await this.authService.requestPasswordResetOtp(data)
  }

  @Public()
  @Post('reset-password-with-otp')
  @ApiOperation({
    summary: 'Reset password with OTP',
    description: 'Reset password using the 6-digit OTP received via email',
  })
  @ApiResponse({
    status: 200,
    description: 'Password reset successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Password has been reset successfully' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired OTP',
  })
  @ApiResponse({
    status: 400,
    description: 'Password confirmation does not match',
  })
  async resetPasswordWithOtp(@Body() data: ResetPasswordWithOtpDto) {
    return await this.authService.resetPasswordWithOtp(data)
  }

  // Legacy endpoints for backward compatibility
  @Public()
  @Post('forgot-password')
  @ApiOperation({
    summary: 'Request password reset (Legacy)',
    description: 'Legacy endpoint - use request-password-reset-otp instead',
  })
  async requestPasswordReset(@Body('email') email: string) {
    return await this.authService.requestPasswordReset(email)
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({
    summary: 'Reset password (Legacy)',
    description: 'Legacy endpoint - use reset-password-with-otp instead',
  })
  @ApiQuery({
    name: 'token',
    required: true,
    description: 'Reset token (now expects OTP)',
  })
  async resetPassword(@Query('token') token: string, @Body() body: ForgetPasswordDTO) {
    return await this.authService.resetPassword(token, body)
  }

  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @Post('validate-password')
  @ApiOperation({
    summary: 'Validate password',
    description: 'Validate if the provided password is correct for the current user',
  })
  async validatePassword(
    @GetCurrentUser() user: TokenPayloadDto,
    @Body('password') password: string,
  ) {
    return await this.authService.validatePassword(user.email, password)
  }

  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({
    summary: 'Get current user',
    description: "Get the current authenticated user's information",
  })
  async getCurrentUser(@GetCurrentUserId() userId: string) {
    const currentUser = await this.authService.getCurrentUser(userId)
    return {
      id: currentUser.id,
      email: currentUser.email,
      fullName: currentUser.fullName,
      role: currentUser.role,
    }
  }
}

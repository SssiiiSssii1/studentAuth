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
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import {
  GetCurrentUser,
  GetCurrentUserId,
  GetRefreshToken,
} from '../../../common/decorators/CurrentUser.decorator'
import { Public } from '../../../common/decorators/Public.decorator'
import { AccessTokenGuard } from '../../../common/guards/access-token.guard'
import { RefreshTokenGuard } from '../../../common/guards/refresh-token.guard'
import { AbstractResponse, GenericResponse } from '../../../common/helpers/nest.helper'
import { ServerRequest } from '../../../common/types/server.type'
import { TokenPayloadDto } from '../../../common/types/token.type'
import { WrapperType } from '../../../common/types/wrapper.type'
import { AuthService, LoginResponse } from '../Services/admin.auth.service'
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO'
import { ChangePassword } from '../dtos/changePassword.DTO'
import { LoginDTO } from '../dtos/login.DTO'
import { RequestPasswordResetOtpDto, ResetPasswordDto } from '../dtos/reset-password-otp.dto'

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
    description: 'Successfully logged in - tokens are set as secure httpOnly cookies',
    schema: {
      type: 'object',
      properties: {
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
    description: 'Tokens refreshed successfully - new tokens are set as secure httpOnly cookies',
    schema: {
      type: 'object',
      properties: {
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
    @GetRefreshToken() refreshToken: string,
    @GenericResponse() res: WrapperType<AbstractResponse>,
  ): Promise<LoginResponse> {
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
  @Post('forgot-password')
  @ApiOperation({
    summary: 'Request password reset link',
    description:
      'Send a password reset link to email. The frontend URL is automatically detected from browser headers (no manual configuration needed).',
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
  async requestPasswordResetOtp(
    @Body() data: RequestPasswordResetOtpDto,
    @Req() req: ServerRequest,
  ) {
    const origin = req.headers.origin
    const referer = req.headers.referer
    const baseUrl = origin || (referer ? new URL(referer).origin : undefined)
    return await this.authService.requestPasswordResetOtp(data, baseUrl)
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({
    summary: 'Reset password with OTP',
    description:
      'Reset password using the 6-digit OTP provided in the query string (from email link).',
  })
  @ApiQuery({
    name: 'otp',
    description: '6-digit OTP code from email link',
    example: '123456',
    required: true,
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
  async resetPasswordWithOtp(@Body() data: ResetPasswordDto, @Query('otp') otp?: string) {
    if (!otp) {
      throw new BadRequestException('OTP is required in query string')
    }
    return await this.authService.resetPasswordWithOtp(data, otp)
  }

  @UseGuards(AccessTokenGuard)
  @ApiBearerAuth()
  @Post('validate-password')
  @ApiOperation({
    summary: 'Validate password',
    description: 'Validate if the provided password is correct for the current user',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        password: { type: 'string' },
      },
    },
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

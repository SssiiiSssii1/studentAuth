import { ApiGetResponse, SmartResponse } from '@common/smart-docs'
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
import {
  GetCurrentUser,
  GetCurrentUserId,
  GetRefreshToken,
} from '../../../common/decorators/CurrentUser.decorator'
import { Public } from '../../../common/decorators/Public.decorator'
import { RefreshTokenGuard } from '../../../common/guards/refresh-token.guard'
import { AbstractResponse, GenericResponse } from '../../../common/helpers/nest.helper'
import { ServerRequest } from '../../../common/types/server.type'
import { TokenPayloadDto } from '../../../common/types/token.type'
import { WrapperType } from '../../../common/types/wrapper.type'
import { AuthService, LoginResponse } from '../Services/admin.auth.service'
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO'
import { ChangePassword } from '../dtos/changePassword.DTO'
import { CurrentUserDto } from '../dtos/current-user.dto'
import { LoginDTO, LoginResponseSchema, MessageResponseSchema } from '../dtos'
import { RequestPasswordResetOtpDto, ResetPasswordDto } from '../dtos/reset-password-otp.dto'
import { ValidatePasswordResponseDto } from '../dtos/validate-password-response.dto'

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
  @SmartResponse({
    success: LoginResponseSchema,
    successDescription: 'Successfully logged in - tokens are set as secure httpOnly cookies',
    errors: [{ status: 401, description: 'Invalid credentials' }],
    includeCommonErrors: false,
  })
  async login(
    @Body() loginDto: LoginDTO,
    @GenericResponse() res: WrapperType<AbstractResponse>,
  ): Promise<LoginResponse> {
    return this.authService.login(loginDto, res)
  }

  @Public()
  @UseGuards(RefreshTokenGuard)
  @HttpCode(200)
  @Post('refresh-token')
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Generate new access and refresh tokens using a valid refresh token',
  })
  @SmartResponse({
    success: LoginResponseSchema,
    successDescription:
      'Tokens refreshed successfully - new tokens are set as secure httpOnly cookies',
    errors: [{ status: 401, description: 'Invalid or expired refresh token' }],
    includeCommonErrors: false,
  })
  async refreshAccessToken(
    @GetRefreshToken() refreshToken: string,
    @GenericResponse() res: WrapperType<AbstractResponse>,
  ): Promise<LoginResponse> {
    return this.authService.refreshToken(refreshToken, res)
  }

  @ApiBearerAuth()
  @HttpCode(200)
  @Post('logout')
  @ApiOperation({
    summary: 'User logout',
    description: 'Clear authentication cookies',
  })
  @SmartResponse({
    success: MessageResponseSchema,
    successDescription: 'Successfully logged out',
    includeCommonErrors: false,
  })
  async logout(
    @GetCurrentUserId() userId: string,
    @GenericResponse() res: WrapperType<AbstractResponse>,
  ): Promise<{ message: string }> {
    await this.authService.logout(userId, res)
    return { message: 'Logged out successfully' }
  }

  @ApiBearerAuth()
  @Patch('change-password')
  @ApiOperation({
    summary: 'Change password',
    description: "Change the current user's password",
  })
  @SmartResponse({
    success: MessageResponseSchema,
    successDescription: 'Password changed successfully',
    errors: [{ status: 401, description: 'Invalid old password' }],
    includeCommonErrors: true,
  })
  async changePassword(@GetCurrentUser() user: TokenPayloadDto, @Body() data: ChangePassword) {
    await this.authService.changePassword(user.email, data)
    return { message: 'Password updated successfully' }
  }

  @ApiBearerAuth()
  @Patch('change-email')
  @ApiOperation({
    summary: 'Change email',
    description: "Change the current user's email address",
  })
  @SmartResponse({
    success: MessageResponseSchema,
    successDescription: 'Email changed successfully',
    errors: [{ status: 409, description: 'Email already exists' }],
    includeCommonErrors: true,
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
  @SmartResponse({
    success: MessageResponseSchema,
    successDescription: 'OTP sent successfully',
    includeCommonErrors: true,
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
  @SmartResponse({
    success: MessageResponseSchema,
    successDescription: 'Password reset successfully',
    errors: [
      { status: 401, description: 'Invalid or expired OTP' },
      { status: 400, description: 'Password confirmation does not match' },
    ],
    includeCommonErrors: false,
  })
  async resetPasswordWithOtp(@Body() data: ResetPasswordDto, @Query('otp') otp?: string) {
    if (!otp) {
      throw new BadRequestException('OTP is required in query string')
    }
    return await this.authService.resetPasswordWithOtp(data, otp)
  }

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
        password: { type: 'string', description: 'Password to validate' },
      },
      required: ['password'],
    },
  })
  @SmartResponse({
    success: ValidatePasswordResponseDto,
    successDescription: 'Password validation result',
    includeCommonErrors: true,
  })
  async validatePassword(
    @GetCurrentUser() user: TokenPayloadDto,
    @Body('password') password: string,
  ): Promise<ValidatePasswordResponseDto> {
    return await this.authService.validatePassword(user.email, password)
  }

  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({
    summary: 'Get current user',
    description: "Get the current authenticated user's information",
  })
  @ApiGetResponse(CurrentUserDto, 'Current user information retrieved successfully')
  async getCurrentUser(@GetCurrentUserId() userId: string): Promise<CurrentUserDto> {
    const currentUser = await this.authService.getCurrentUser(userId)
    return {
      id: currentUser.id,
      email: currentUser.email,
      fullName: currentUser.fullName,
      role: currentUser.role,
    }
  }
}

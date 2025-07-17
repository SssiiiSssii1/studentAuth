import {
  Body,
  Controller,
  HttpCode,
  Post,
  Query,
  Req,
  Request,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger'
import { FastifyReply, FastifyRequest } from 'fastify'
import { AuthService } from './auth.service'
import { IJWTPayload } from './Domain/Interfaces/jwtPayload.interface'
import { ChangeEmailDTO } from './DTO/changeEmail.DTO'
import { ChangePassword } from './DTO/changePassword.DTO'
import { ForgetPasswordDTO } from './DTO/forgetPasswordDTO.DTO'
import { LoginDTO } from './DTO/login.DTO'
import { JwtAuthGuard } from './Infrastructure/Guards/jwt.guard'
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authS: AuthService) {}

  @HttpCode(200)
  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({
    status: 200,
    description: 'Successfully logged in',
    schema: {
      example: {
        message: 'Login successful',
      },
    },
  })
  async login(@Body() data: LoginDTO, @Res() res: FastifyReply) {
    const { accessToken, refreshToken } = await this.authS.login(data)

    res.setCookie('access_token', accessToken, {
      httpOnly: true,
      sameSite: 'strict',
      path: '/',
      maxAge: 15 * 60, // 15 دقيقة
    })
    res.setCookie('refresh_token', refreshToken, {
      httpOnly: true,
      sameSite: 'strict',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 أيام
    })

    return res.send({
      message: 'Login successful',
    })
  }

  @HttpCode(200)
  @Post('refresh-token')
  @ApiOperation({ summary: 'Refresh JWT token' })
  @ApiResponse({
    status: 200,
    description: 'Token refreshed',
    schema: {
      example: {
        message: 'Tokens refreshed successfully',
      },
    },
  })
  async refreshAccessToken(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const refreshToken = req.cookies?.refresh_token

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found in cookies')
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await this.authS.refreshAccessToken(refreshToken)

    res.setCookie('access_token', accessToken, {
      httpOnly: true,
      path: '/',
      sameSite: 'strict',
      secure: false,
      maxAge: 15 * 60,
    })

    res.setCookie('refresh_token', newRefreshToken, {
      httpOnly: true,
      path: '/',
      sameSite: 'strict',
      secure: false,
      maxAge: 7 * 24 * 60 * 60,
    })

    return { message: 'Tokens refreshed successfully' }
  }

  @HttpCode(200)
  @Post('logout')
  @ApiOperation({ summary: 'Logout user' })
  @ApiResponse({
    status: 200,
    description: 'User logged out successfully',
    schema: {
      example: {
        message: 'Logout successful',
      },
    },
  })
  logout(@Body('refreshToken') token: string, @Res({ passthrough: true }) res: FastifyReply) {
    res.setCookie('access_token', '', {
      path: '/',
      httpOnly: true,
      expires: new Date(0),
    })

    res.setCookie('refresh_token', '', {
      path: '/',
      httpOnly: true,
      expires: new Date(0),
    })

    return this.authS.logout(token)
  }

  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change password' })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
    schema: {
      example: {
        message: 'Password changed successfully',
      },
    },
  })
  changePassword(@Request() req: { user: IJWTPayload }, @Body() data: ChangePassword) {
    this.authS.changePassword(req.user.email, data)
    return { msg: 'Password changed successfully' }
  }

  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Post('change-email')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change email address' })
  @ApiResponse({
    status: 200,
    description: 'Email changed successfully',
    schema: {
      example: {
        message: 'Email changed successfully',
      },
    },
  })
  changeEmail(
    @Request() req: { user: IJWTPayload },
    @Body() body: ChangeEmailDTO,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const msg = this.authS.changeEmail(req.user.email, body)
    res.setCookie('access_token', '', {
      path: '/',
      httpOnly: true,
      expires: new Date(0),
    })

    res.setCookie('refresh_token', '', {
      path: '/',
      httpOnly: true,
      expires: new Date(0),
    })

    return msg
  }

  @HttpCode(200)
  @Post('forgot-password')
  @ApiOperation({ summary: 'Request forgot password email' })
  @ApiResponse({
    status: 200,
    description: 'Reset link sent to email',
    schema: {
      example: {
        message: 'Reset link sent to your email',
        resetLink: 'http://localhost:3000/auth/reset-password?token=abc123',
      },
    },
  })
  @HttpCode(200)
  async forgotPassword(@Body('email') email: string) {
    return this.authS.requestPasswordReset(email)
  }

  @HttpCode(200)
  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password using token from query' })
  @ApiQuery({ name: 'token', required: true, description: 'Reset token from email' })
  @ApiResponse({
    status: 200,
    description: 'Password reset successfully',
    schema: {
      example: {
        message: 'Password reset successfully',
      },
    },
  })
  resetPassword(@Query('token') token: string, @Body() body: ForgetPasswordDTO) {
    return this.authS.resetPassword(token, body)
  }

  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Post('validate-password')
  @HttpCode(200)
  @ApiOperation({ summary: 'Check if password is correct using email' })
  @ApiResponse({
    status: 200,
    description: 'Correct password',
    schema: {
      example: {
        valid: true,
        message: 'Password is correct',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid password or email',
    schema: {
      example: {
        statusCode: 401,
        message: 'Invalid password',
        error: 'Unauthorized',
      },
    },
  })
  @HttpCode(200)
  async validatePassword(
    @Body() body: { password: string },
    @Request() req: { user: IJWTPayload },
  ) {
    return this.authS.validatePassword(req.user.email, body.password)
  }
}

import { Body, Controller, Patch, Post, Req, Res, UseGuards, BadRequestException, NotFoundException, InternalServerErrorException, UnauthorizedException, Get, Query, HttpCode } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { InstructorAuthService } from '../Services/instructor.auth.service';
import { CreateInstructorDto } from '@src/modules/instructors/dtos/create-instructor.dto';
import { AcceptInstructorInvitationDto } from '../dtos/accept-instructor-invitation.dto';
import { LoginDTO } from '../dtos/login.DTO';
import { Public } from '@src/common/decorators/Public.decorator';
import { GetCurrentUser, Role, Roles, ServerRequest, TokenPayloadDto } from '@src/common';
import { ChangePassword } from '../dtos/changePassword.DTO';
import { ChangeEmailDTO } from '../dtos/changeEmail.DTO';
import { AccessTokenGuard } from '@src/common/guards/access-token.guard';
import { UserType } from '@src/common/types/token.type';
import { CustomConfigService } from '@src/common/config/config.service';
import { Logger } from '@nestjs/common';
import { RequestPasswordResetOtpDto, ResetPasswordDto } from '../dtos/reset-password-otp.dto';
import {
    GetCurrentUserId,
    GetRefreshToken,
} from '../../../common/decorators/CurrentUser.decorator'
import { AbstractResponse, GenericResponse } from '../../../common/helpers/nest.helper'
import { WrapperType } from '@src/common/types/wrapper.type';
import { LoginResponse } from '../Services/admin.auth.service';
import { RefreshTokenGuard } from '../../../common/guards/refresh-token.guard'




@ApiTags('Instructor Auth')
@Controller('auth/instructor')
@UseGuards(AccessTokenGuard)
export class InstructorAuthController {
    private readonly logger = new Logger(InstructorAuthController.name);

    constructor(
        private readonly instructorAuthService: InstructorAuthService,
        private readonly configService: CustomConfigService
    ) { }

    @Post('create')
   // @Roles(Role.ADMIN)
  //  @ApiBearerAuth()
   @Public()
    @ApiOperation({ summary: 'Create a new instructor (Admin)' })
    @ApiResponse({
        status: 201,
        description: 'Instructor created and invitation sent'
    }
    )
    @ApiResponse({
        status: 400,
        description: 'Bad request'
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized'
    })
    async createInstructor(
        @Body() createInstructorDto: CreateInstructorDto,
        @Req() req: ServerRequest
    ) {
        const origin = req.headers.origin;
        const referer = req.headers.referer;
        const baseUrl = origin || (referer ? new URL(referer).origin : 'http://localhost:3000');
        return await this.instructorAuthService.createInstructor(createInstructorDto, baseUrl);
    }

    @Post('accept-invitation')
    @Public()
    @ApiOperation({ summary: 'Accept instructor invitation and set password' })
    @ApiResponse({
        status: 200,
        description: 'Invitation accepted successfully'
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request'
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized'
    })
    async acceptInvitation(
        @Query('token') token: string,
        @Body() acceptInvitationDto: AcceptInstructorInvitationDto,
    ) {
        return await this.instructorAuthService.acceptInvitation(token, acceptInvitationDto);
    }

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
        return this.instructorAuthService.login(loginDto, res)
    }


    @Post('request-password-reset')
    @Public()
    @ApiOperation({
        summary: 'Request password reset OTP',
        description: 'Sends an OTP to the instructor\'s email for password reset'
    })
    @ApiResponse({
        status: 200,
        description: 'OTP sent successfully'
    })
    async requestPasswordReset(
        @Body() data: RequestPasswordResetOtpDto,
        @Req() req: ServerRequest
    ) {
        const origin = req.headers.origin;
        const referer = req.headers.referer;
        const baseUrl = origin || (referer ? new URL(referer).origin : 'http://localhost:3000');
        return await this.instructorAuthService.requestPasswordResetOtp(data, baseUrl);
    }

    @Post('reset-password')
    @Public()
    @ApiOperation({
        summary: 'Reset password using OTP',
        description: 'Resets the instructor\'s password using the provided OTP'
    })
    @ApiResponse({
        status: 200,
        description: 'Password reset successful'
    })

    async resetPassword(
        @Body() data: ResetPasswordDto,
        @Query('otp') otp: string
    ) {
        return await this.instructorAuthService.resetPasswordWithOtp(data, otp);
    }

    @ApiBearerAuth()
    @Patch('change-password')
    async changePassword(@GetCurrentUser() user: TokenPayloadDto, @Body() data: ChangePassword) {
        const result = await this.instructorAuthService.changePassword(user.email, data);
        return result;
    }

    @ApiBearerAuth()
    @Roles(Role.INSTRUCTOR)
    @Patch('change-email')
    @ApiOperation({
        summary: 'Change instructor email',
        description: 'Change the email address of the current instructor'
    })
    @ApiResponse({
        status: 200,
        description: 'Email changed successfully'
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid request or email already in use'
    })
    @ApiResponse({
        status: 401,
        description: 'Invalid password'
    })
    async changeEmail(
        @GetCurrentUser() user: TokenPayloadDto,
        @Body() data: ChangeEmailDTO
    ) {
        
        return await this.instructorAuthService.changeEmail(user.email, data);
    }

    @ApiBearerAuth()
    @Get('me')
    @Roles(Role.INSTRUCTOR)
    @ApiOperation({
        summary: 'Get current instructor profile',
        description: 'Returns the profile of the currently authenticated instructor'
    })
    @ApiResponse({
        status: 200,
        description: 'Current instructor profile'
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized'
    })
    async getCurrentUser(@GetCurrentUser() user: TokenPayloadDto) {
    
        const instructor = await this.instructorAuthService.getCurrentUser(user.sub);

        // Return sanitized instructor data
        return {
            id: instructor.id,
            email: instructor.email,
            name: instructor.name,
            role: instructor.role,
            isActive: instructor.isActive,
            createdAt: instructor.created_at,
            updatedAt: instructor.updated_at
        };
    }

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
        await this.instructorAuthService.logout(userId, res);
        return { message: 'Logged out successfully' };
    }

    @Public()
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
        return this.instructorAuthService.refreshToken(refreshToken, res)
    }

}

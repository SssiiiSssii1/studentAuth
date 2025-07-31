import { Body, Controller, Patch, Post, Req, Res, UseGuards, BadRequestException, NotFoundException, InternalServerErrorException, UnauthorizedException, Get, Query, HttpCode } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { InstructorAuthService } from '../Services/instructor.auth.service';
import { CreateInstructorDto } from '@src/modules/instructors/dtos/create-instructor.dto';
import { AcceptInstructorInvitationDto } from '../dtos/accept-instructor-invitation.dto';
import { Public } from '@src/common/decorators/Public.decorator';
import {  Role, Roles, ServerRequest } from '@src/common';
import { AccessTokenGuard } from '@src/common/guards/access-token.guard';
import { CustomConfigService } from '@src/common/config/config.service';
import { Logger } from '@nestjs/common';





@ApiTags('instructors')
@Controller('instructors')
@UseGuards(AccessTokenGuard)
export class InstructorAuthController {
    private readonly logger = new Logger(InstructorAuthController.name);

    constructor(
        private readonly instructorAuthService: InstructorAuthService,
        private readonly configService: CustomConfigService
    ) { }

    @Post('create')
    @Roles(Role.ADMIN)
    @ApiBearerAuth()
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
         
}

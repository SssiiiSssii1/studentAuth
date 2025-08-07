import { Public, Roles } from '@common/decorators'
import { RolesGuard } from '@common/guards'
import { MessageResponseSchema, SmartResponse } from '@common/smart-docs'
import { CreateInstructorDto } from '@modules/auth/dtos/create-instructor.dto'
import { Body, Controller, Logger, Post, Query, Req, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'
import { AcceptInstructorInvitationDto } from '../dtos/accept-instructor-invitation.dto'
import { InstructorAuthService } from '../Services/instructor.auth.service'
import { Role, ServerRequest } from '@src/common'

@ApiTags('instructors')
@Controller('instructors')
@UseGuards(RolesGuard)
export class InstructorAuthController {
    private readonly logger = new Logger(InstructorAuthController.name)

    constructor(private readonly instructorAuthService: InstructorAuthService) { }

    @Post('create')
    @Roles(Role.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Create a new instructor and send invitation (Admin)',
        description:
            'Create a new instructor and send them an invitation email to set up their account',
    })
    @ApiBody({ type: CreateInstructorDto })
    @SmartResponse({
        success: MessageResponseSchema,
        successStatus: 201,
        successDescription: 'Instructor created and invitation sent',
        errors: [
            { status: 400, description: 'Bad request - Email already exists' },
            { status: 409, description: 'Conflict - Instructor with this email already exists' },
        ],
        includeCommonErrors: true,
    })
    async createInstructor(
        @Body() createInstructorDto: CreateInstructorDto,
        @Req() req: ServerRequest,
    ) {
        const origin = req.headers.origin
        const referer = req.headers.referer
        const baseUrl = origin || (referer ? new URL(referer).origin : 'http://localhost:3000')
        return await this.instructorAuthService.createInstructor(createInstructorDto, baseUrl)
    }

    @Public()
    @Post('accept-invitation')
    @ApiOperation({
        summary: 'Accept instructor invitation and set password',
        description: 'Accept the instructor invitation using the token and set up the account password',
    })
    @ApiBody({ type: AcceptInstructorInvitationDto })
    @SmartResponse({
        success: MessageResponseSchema,
        successDescription: 'Invitation accepted successfully',
        errors: [
            { status: 400, description: 'Bad request - Invalid token or passwords do not match' },
            { status: 404, description: 'Not found - Invalid or expired invitation token' },
        ],
        includeCommonErrors: false, // This is a public endpoint, don't include auth errors
    })
    async acceptInvitation(
        @Query('token') token: string,
        @Body() acceptInvitationDto: AcceptInstructorInvitationDto,
    ) {
        return await this.instructorAuthService.acceptInvitation(token, acceptInvitationDto)
    }
}

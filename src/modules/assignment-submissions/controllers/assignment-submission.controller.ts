import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common'
import { ApiBody, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger'
import { MessageResponseSchema, SmartResponse } from '@common/smart-docs'
import { CreateAssignmentSubmissionDto } from '../dtos/assignment-submission.dto'
import { AssignmentSubmissionSchema } from '../dtos/assignment-submission.schema'
import { AssignmentSubmissionService } from '../services/assignment-submission.service'

@ApiTags('assignment-submissions')
@Controller('assignment-submissions')
export class AssignmentSubmissionController {
    constructor(private readonly assignmentSubmissionService: AssignmentSubmissionService) { }

    @Post()
    @ApiOperation({
        summary: 'Submit an assignment',
        description: 'Creates a new assignment submission for a student',
    })
    @ApiBody({ description: 'Assignment submission details', type: CreateAssignmentSubmissionDto })
    @SmartResponse({ success: AssignmentSubmissionSchema, successStatus: 201, successDescription: 'Assignment submitted successfully', includeCommonErrors: true })
    async submitAssignment(@Body() createDto: CreateAssignmentSubmissionDto) {
        return await this.assignmentSubmissionService.createSubmission(createDto)
    }

    @Get()
    @ApiOperation({
        summary: 'List assignment submissions',
        description:
            'Retrieves submissions. Supports optional filters by assignmentId and/or studentId.',
    })
    @ApiQuery({ name: 'assignmentId', required: false, description: 'Assignment ID', type: 'string' })
    @ApiQuery({ name: 'studentId', required: false, description: 'Student ID', type: 'string' })
    @SmartResponse({ success: AssignmentSubmissionSchema, successDescription: 'Submissions fetched successfully', includeCommonErrors: true, isArray: true })
    async getSubmissions(
        @Query('assignmentId') assignmentId?: string,
        @Query('studentId') studentId?: string,
    ) {
        const result = await this.assignmentSubmissionService.listSubmissions({ assignmentId, studentId })
        return Array.isArray(result) ? result : [result]
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Get submission by ID',
        description: 'Retrieves a specific assignment submission by its ID',
    })
    @ApiParam({
        name: 'id',
        description: 'Submission ID',
        type: 'string',
        example: 'uuid-string',
    })
    @SmartResponse({ success: AssignmentSubmissionSchema, successDescription: 'Submission fetched successfully', includeCommonErrors: true })
    async getSubmissionById(@Param('id', ParseUUIDPipe) id: string) {
        return await this.assignmentSubmissionService.findSubmissionById(id)
    }

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete an assignment submission',
        description: 'Deletes an assignment submission (only if not graded)',
    })
    @ApiParam({
        name: 'id',
        description: 'Submission ID',
        type: 'string',
        example: 'submission-uuid-123',
    })
    @SmartResponse({ success: MessageResponseSchema, successDescription: 'Submission deleted successfully', includeCommonErrors: true })
    async deleteSubmission(@Param('id', ParseUUIDPipe) id: string) {
        await this.assignmentSubmissionService.deleteSubmission(id)
        return { message: 'Submission deleted successfully' }
    }
}

import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common'
import { ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger'
import { CreateAssignmentSubmissionDto } from '../dtos/assignment-submission.dto'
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
    @ApiBody({
        description: 'Assignment submission details',
        type: CreateAssignmentSubmissionDto,
    })
    @ApiResponse({
        status: 201,
        description: 'Assignment submitted successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request - Invalid input data',
    })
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
    @ApiResponse({ status: 200, description: 'Submissions fetched successfully' })
    async getSubmissions(
        @Query('assignmentId') assignmentId?: string,
        @Query('studentId') studentId?: string,
    ) {
        return this.assignmentSubmissionService.listSubmissions({ assignmentId, studentId })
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
    @ApiResponse({
        status: 200,
        description: 'Submission fetched successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Submission not found',
    })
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
    @ApiResponse({
        status: 200,
        description: 'Submission deleted successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Submission not found',
    })
    @ApiResponse({
        status: 409,
        description: 'Cannot delete graded submission',
    })
    async deleteSubmission(@Param('id', ParseUUIDPipe) id: string) {
        await this.assignmentSubmissionService.deleteSubmission(id)
        return { message: 'Submission deleted successfully' }
    }
}

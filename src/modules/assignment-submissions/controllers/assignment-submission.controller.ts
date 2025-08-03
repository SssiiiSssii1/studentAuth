import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, Delete, NotFoundException } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiQuery } from '@nestjs/swagger'
import { AssignmentSubmissionService } from '../services/assignment-submission.service'
import { CreateAssignmentSubmissionDto, SubmissionResponseDto, SubmissionViewDto } from '../dtos/assignment-submission.dto'

@ApiTags('Assignment Submissions')
@Controller('assignment-submissions')
export class AssignmentSubmissionController {
    constructor(private readonly assignmentSubmissionService: AssignmentSubmissionService) { }

    @Post('submit')
    @ApiOperation({
        summary: 'Submit an assignment',
        description: 'Creates a new assignment submission for a student'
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
        description: 'Bad request - Invalid input data'
    })
    async submitAssignment(@Body() createDto: CreateAssignmentSubmissionDto) {
        const submission = await this.assignmentSubmissionService.createSubmission(createDto)
        return {
            message: 'Assignment submitted successfully',
            data: { id: submission.id }
        }
    }

    @Get('all')
    @ApiOperation({
        summary: 'Get all assignment submissions',
        description: 'Retrieves a list of all assignment submissions in the system'
    })
    @ApiResponse({
        status: 200,
        description: 'Submissions fetched successfully',
    })
    async getAllSubmissions() {
        const submissions = await this.assignmentSubmissionService.findAllSubmissions()
        return {
            message: 'Submissions fetched successfully',
            data: submissions
        }
    }

    @Get('submission/:id')
    @ApiOperation({
        summary: 'Get submission by ID',
        description: 'Retrieves a specific assignment submission by its ID'
    })
    @ApiParam({
        name: 'id',
        description: 'Submission ID',
        type: 'string',
        example: 'uuid-string'
    })
    @ApiResponse({
        status: 200,
        description: 'Submission fetched successfully',
    })
    @ApiResponse({
        status: 404,
        description: 'Submission not found'
    })
    async getSubmissionById(@Param('id', ParseUUIDPipe) id: string) {
        const submission = await this.assignmentSubmissionService.findSubmissionById(id)
        if (!submission) {
            throw new NotFoundException('Submission not found')
        }
        return {
            message: 'Submission fetched successfully',
            data: submission
        }
    }



    @Get('student/:studentId')
    @ApiOperation({
        summary: 'Get submissions by student',
        description: 'Retrieves all submissions by a specific student'
    })
    @ApiParam({
        name: 'studentId',
        description: 'Student ID',
        type: 'string',
        example: 'student-uuid-456'
    })
    @ApiResponse({
        status: 200,
        description: 'Submissions fetched successfully',
        type: [SubmissionResponseDto]
    })
    async getSubmissionsByStudent(@Param('studentId', ParseUUIDPipe) studentId: string) {
        const submissions = await this.assignmentSubmissionService.findSubmissionsByStudent(studentId)
        return {
            message: 'Submissions fetched successfully',
            data: submissions
        }
    }

    @Get('assignment/:assignmentId/student/:studentId')
    @ApiOperation({
        summary: 'Get submission by assignment and student',
        description: 'Retrieves a specific submission for an assignment by a student'
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'Assignment ID',
        type: 'string',
        example: 'assignment-uuid-123'
    })
    @ApiParam({
        name: 'studentId',
        description: 'Student ID',
        type: 'string',
        example: 'student-uuid-456'
    })
    @ApiResponse({
        status: 200,
        description: 'Submission fetched successfully',
        type: SubmissionResponseDto
    })
    @ApiResponse({
        status: 404,
        description: 'Submission not found'
    })
    async getSubmissionByAssignmentAndStudent(
        @Param('assignmentId', ParseUUIDPipe) assignmentId: string,
        @Param('studentId', ParseUUIDPipe) studentId: string
    ) {
        const submission = await this.assignmentSubmissionService.findSubmissionByAssignmentAndStudent(assignmentId, studentId)
        if (!submission) {
            throw new NotFoundException('Submission not found for this assignment and student')
        }
        return {
            message: 'Submission fetched successfully',
            data: submission
        }
    }

    @Get('check-submission')
    @ApiOperation({
        summary: 'Check if student submitted assignment',
        description: 'Checks if a specific student has submitted a specific assignment'
    })
    @ApiQuery({
        name: 'assignmentId',
        description: 'Assignment ID',
        type: 'string',
        example: 'assignment-uuid-123'
    })
    @ApiQuery({
        name: 'studentId',
        description: 'Student ID',
        type: 'string',
        example: 'student-uuid-456'
    })
    @ApiResponse({
        status: 200,
        description: 'Submission status checked successfully',
    })
    async checkStudentSubmission(
        @Query('assignmentId', ParseUUIDPipe) assignmentId: string,
        @Query('studentId', ParseUUIDPipe) studentId: string
    ) {
        const hasSubmitted = await this.assignmentSubmissionService.checkIfStudentSubmittedAssignment(assignmentId, studentId)
        return {
            message: 'Submission status checked successfully',
            data: {
                hasSubmitted,
                assignmentId,
                studentId
            }
        }
    }

    @Get('assignment/:assignmentId/submissions')
    @ApiOperation({
        summary: 'View submissions by assignment',
        description: 'Retrieves all submissions for a specific assignment with grading status'
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'Assignment ID',
        type: 'string',
        example: 'assignment-uuid-123'
    })
    @ApiResponse({
        status: 200,
        description: 'Submissions fetched successfully',
        type: [SubmissionViewDto]
    })
    async viewSubmissionsByAssignment(@Param('assignmentId', ParseUUIDPipe) assignmentId: string) {
        const submissions = await this.assignmentSubmissionService.viewSubmissionsByAssignment(assignmentId)
        return {
            message: 'Submissions fetched successfully',
            data: submissions
        }
    }

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete an assignment submission',
        description: 'Deletes an assignment submission (only if not graded)'
    })
    @ApiParam({
        name: 'id',
        description: 'Submission ID',
        type: 'string',
        example: 'submission-uuid-123'
    })
    @ApiResponse({
        status: 200,
        description: 'Submission deleted successfully'
    })
    @ApiResponse({
        status: 404,
        description: 'Submission not found'
    })
    @ApiResponse({
        status: 409,
        description: 'Cannot delete graded submission'
    })
    async deleteSubmission(@Param('id', ParseUUIDPipe) id: string) {
        await this.assignmentSubmissionService.deleteSubmission(id)
        return {
            message: 'Submission deleted successfully'
        }
    }
} 
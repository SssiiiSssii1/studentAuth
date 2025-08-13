import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common'
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger'
import { GradeResponseDto } from '../dtos/grade-response.dto'
import { GradesDto } from '../dtos/grades.dto'
import { UpdateGradeDto } from '../dtos/updateGrade.dto'
import { GradesService } from '../services/grades.service'

@ApiTags('grades')
@Controller('grades')
export class GradesController {
    constructor(private readonly gradesService: GradesService) { }

    @Post()
    @ApiOperation({
        summary: 'Create a new grade',
        description: 'Creates a new grade for an assignment with feedback and grade percentage',
    })
    @ApiBody({
        description: 'Grade details including percentage, feedback, and assignment information',
        type: GradesDto,
    })
    @ApiResponse({
        status: 201,
        description: 'Grade created successfully',
        type: GradeResponseDto,
    })
    @ApiResponse({
        status: 400,
        description:
            'Bad request - Invalid input data (e.g., grade percentage out of range, missing required fields)',
    })
    @ApiResponse({
        status: 404,
        description: 'Assignment or instructor not found',
    })
    async createGrade(@Body() grade: GradesDto) {
        return await this.gradesService.createGrade(grade)
    }

    @Put(':studentId/:assignmentId')
    @ApiOperation({
        summary: 'Update an existing grade',
        description:
            'Updates an existing grade by student and assignment ID with new grade percentage and feedback',
    })
    @ApiParam({
        name: 'studentId',
        description: 'ID of the student',
        type: 'string',
        example: 'student-uuid-789',
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'ID of the assignment',
        type: 'string',
        example: 'assignment-uuid-456',
    })
    @ApiBody({
        description: 'Updated grade information including new percentage and feedback',
        type: UpdateGradeDto,
    })
    @ApiResponse({
        status: 200,
        description: 'Grade updated successfully',
        type: GradeResponseDto,
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request - Invalid input data (e.g., grade percentage out of range)',
    })
    @ApiResponse({
        status: 404,
        description: 'Grade not found',
    })
    async updateGrade(
        @Param('studentId', ParseUUIDPipe) studentId: string,
        @Param('assignmentId', ParseUUIDPipe) assignmentId: string,
        @Body() grade: UpdateGradeDto,
    ) {
        const updatedGrade = await this.gradesService.updateGrade(studentId, assignmentId, grade)
        return updatedGrade
    }
    @Put(':studentId/:assignmentId/feedback')
    @ApiOperation({
        summary: 'Update grade feedback',
        description: 'Updates the feedback for an existing grade by student and assignment ID',
    })
    @ApiParam({
        name: 'studentId',
        description: 'ID of the student',
        type: 'string',
        example: 'student-uuid-789',
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'ID of the assignment',
        type: 'string',
        example: 'assignment-uuid-456',
    })
    @ApiBody({
        description: 'Updated feedback text',
        schema: {
            type: 'object',
            properties: {
                feedback: {
                    type: 'string',
                    example: 'Excellent work on improving the code structure!',
                },
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Feedback updated successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Feedback updated successfully' },
                data: { type: 'string', example: 'Excellent work on improving the code structure!' },
            },
        },
    })
    @ApiResponse({
        status: 404,
        description: 'Grade not found',
    })
    async updateFeedback(
        @Param('studentId', ParseUUIDPipe) studentId: string,
        @Param('assignmentId', ParseUUIDPipe) assignmentId: string,
        @Body('feedback') feedback: string,
    ) {
        return await this.gradesService.updateFeedback(studentId, assignmentId, feedback)
    }

    @Get(':studentId/:assignmentId')
    @ApiOperation({
        summary: 'Get grade for student assignment',
        description: 'Retrieves the grade percentage for a specific student and assignment',
    })
    @ApiParam({
        name: 'studentId',
        description: 'ID of the student',
        type: 'string',
        example: 'student-uuid-789',
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'ID of the assignment',
        type: 'string',
        example: 'assignment-uuid-456',
    })
    @ApiResponse({
        status: 200,
        description: 'Grade retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Grade retrieved successfully' },
                data: { type: 'integer', example: 85 },
            },
        },
    })
    @ApiResponse({
        status: 404,
        description: 'Grade not found',
    })
    async getGrade(
        @Param('studentId', ParseUUIDPipe) studentId: string,
        @Param('assignmentId', ParseUUIDPipe) assignmentId: string,
    ) {
        return await this.gradesService.getGrade(studentId, assignmentId)
    }

    @Get(':studentId/:assignmentId/feedback')
    @ApiOperation({
        summary: 'Get feedback for student assignment',
        description: 'Retrieves the feedback text for a specific student and assignment',
    })
    @ApiParam({
        name: 'studentId',
        description: 'ID of the student',
        type: 'string',
        example: 'student-uuid-789',
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'ID of the assignment',
        type: 'string',
        example: 'assignment-uuid-456',
    })
    @ApiResponse({
        status: 200,
        description: 'Feedback retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Feedback retrieved successfully' },
                data: {
                    type: 'string',
                    example: 'Excellent work! Well-structured code and comprehensive documentation.',
                },
            },
        },
    })
    @ApiResponse({
        status: 404,
        description: 'Feedback not found',
    })
    async getFeedback(
        @Param('studentId', ParseUUIDPipe) studentId: string,
        @Param('assignmentId', ParseUUIDPipe) assignmentId: string,
    ) {
        return await this.gradesService.getFeedback(studentId, assignmentId)
    }
}

import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common'
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger'
import { MessageResponseSchema, SmartResponse } from '@common/smart-docs'
import { GradeResponseDto } from '../dtos/grade-response.dto'
import { GradeSchema } from '../dtos/grade.schema'
import { GradeValueSchema } from '../dtos/grade-value.schema'
import { FeedbackSchema } from '../dtos/feedback.schema'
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
    @SmartResponse({ success: GradeSchema, successStatus: 201, successDescription: 'Grade created successfully', includeCommonErrors: true })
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
    @SmartResponse({ success: GradeSchema, successDescription: 'Grade updated successfully', includeCommonErrors: true })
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
    @SmartResponse({ success: MessageResponseSchema, successDescription: 'Feedback updated successfully', includeCommonErrors: true })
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
    @SmartResponse({ success: GradeValueSchema, successDescription: 'Grade retrieved successfully', includeCommonErrors: true })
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
    @SmartResponse({ success: FeedbackSchema, successDescription: 'Feedback retrieved successfully', includeCommonErrors: true })
    async getFeedback(
        @Param('studentId', ParseUUIDPipe) studentId: string,
        @Param('assignmentId', ParseUUIDPipe) assignmentId: string,
    ) {
        return await this.gradesService.getFeedback(studentId, assignmentId)
    }
}

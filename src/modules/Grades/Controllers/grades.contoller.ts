import { Body, Controller, Get, NotFoundException, Param, ParseUUIDPipe, Post, Put } from "@nestjs/common";
import { GradesService } from "../Services/grades.service";
import { GradesDTO } from "../DTOs/grades.dto";
import { UpdateGradeDTO } from "../DTOs/updateGrade.dto";
import { GradeResponseDto } from "../DTOs/grade-response.dto";
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiParam } from "@nestjs/swagger";

@ApiTags('Grades')
@Controller('grades')
export class GradesController {
    constructor(private readonly gradesService: GradesService) { }

    @Post('add-grade')
    @ApiOperation({
        summary: 'Create a new grade',
        description: 'Creates a new grade for an assignment with feedback and grade percentage'
    })
    @ApiBody({
        description: 'Grade details including percentage, feedback, and assignment information',
        type: GradesDTO,
    })
    @ApiResponse({
        status: 201,
        description: 'Grade created successfully',
        type: GradeResponseDto
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request - Invalid input data (e.g., grade percentage out of range, missing required fields)'
    })
    @ApiResponse({
        status: 404,
        description: 'Assignment or instructor not found'
    })
    async createGrade(@Body() grade: GradesDTO) {
        const newGrade = await this.gradesService.createGrade(grade);
        return {
            message: 'Grade created successfully',
            data: { id: newGrade.id, gradePercentage: newGrade.gradePercentage, feedback: newGrade.feedback }
        };
    }

    @Put('update-grade/:studentId/:assignmentId')
    @ApiOperation({
        summary: 'Update an existing grade',
        description: 'Updates an existing grade by student and assignment ID with new grade percentage and feedback'
    })
    @ApiParam({
        name: 'studentId',
        description: 'ID of the student',
        type: 'string',
        example: 'student-uuid-789'
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'ID of the assignment',
        type: 'string',
        example: 'assignment-uuid-456'
    })
    @ApiBody({
        description: 'Updated grade information including new percentage and feedback',
        type: UpdateGradeDTO,
    })
    @ApiResponse({
        status: 200,
        description: 'Grade updated successfully',
        type: GradeResponseDto
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request - Invalid input data (e.g., grade percentage out of range)'
    })
    @ApiResponse({
        status: 404,
        description: 'Grade not found'
    })
    async updateGrade(@Param('studentId', ParseUUIDPipe) studentId: string, @Param('assignmentId', ParseUUIDPipe) assignmentId: string, @Body() grade: UpdateGradeDTO) {
        const updatedGrade = await this.gradesService.updateGrade(studentId, assignmentId, grade);
        return {
            message: 'Grade updated successfully',
            data: { id: updatedGrade?.id, gradePercentage: updatedGrade?.gradePercentage }
        };
    }
    @Put('update-feedback/:studentId/:assignmentId')
    @ApiOperation({
        summary: 'Update grade feedback',
        description: 'Updates the feedback for an existing grade by student and assignment ID'
    })
    @ApiParam({
        name: 'studentId',
        description: 'ID of the student',
        type: 'string',
        example: 'student-uuid-789'
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'ID of the assignment',
        type: 'string',
        example: 'assignment-uuid-456'
    })
    @ApiBody({
        description: 'Updated feedback text',
        schema: {
            type: 'object',
            properties: {
                feedback: {
                    type: 'string',
                    example: 'Excellent work on improving the code structure!'
                }
            }
        }
    })
    @ApiResponse({
        status: 200,
        description: 'Feedback updated successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Feedback updated successfully' },
                data: { type: 'string', example: 'Excellent work on improving the code structure!' }
            }
        }
    })
    @ApiResponse({
        status: 404,
        description: 'Grade not found'
    })
    async updateFeedback(@Param('studentId', ParseUUIDPipe) studentId: string, @Param('assignmentId', ParseUUIDPipe) assignmentId: string, @Body('feedback') feedback: string) {
        const updatedFeedback = await this.gradesService.updateFeedback(studentId, assignmentId, feedback);
        return {
            message: 'Feedback updated successfully',
            data: { id: updatedFeedback?.id, feedback: updatedFeedback?.feedback }
        };
    }

    @Get('get-grade/:studentId/:assignmentId')
    @ApiOperation({
        summary: 'Get grade for student assignment',
        description: 'Retrieves the grade percentage for a specific student and assignment'
    })
    @ApiParam({
        name: 'studentId',
        description: 'ID of the student',
        type: 'string',
        example: 'student-uuid-789'
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'ID of the assignment',
        type: 'string',
        example: 'assignment-uuid-456'
    })
    @ApiResponse({
        status: 200,
        description: 'Grade retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Grade retrieved successfully' },
                data: { type: 'integer', example: 85 }
            }
        }
    })
    @ApiResponse({
        status: 404,
        description: 'Grade not found'
    })
    async getGrade(@Param('studentId', ParseUUIDPipe) studentId: string, @Param('assignmentId', ParseUUIDPipe) assignmentId: string) {
        const grade = await this.gradesService.getGrade(studentId, assignmentId);
        if (!grade) {
            throw new NotFoundException('Grade not found');
        }
        return {
            message: 'Grade retrieved successfully',
            data: grade
        };
    }

    @Get('get-feedback/:studentId/:assignmentId')
    @ApiOperation({
        summary: 'Get feedback for student assignment',
        description: 'Retrieves the feedback text for a specific student and assignment'
    })
    @ApiParam({
        name: 'studentId',
        description: 'ID of the student',
        type: 'string',
        example: 'student-uuid-789'
    })
    @ApiParam({
        name: 'assignmentId',
        description: 'ID of the assignment',
        type: 'string',
        example: 'assignment-uuid-456'
    })
    @ApiResponse({
        status: 200,
        description: 'Feedback retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Feedback retrieved successfully' },
                data: { type: 'string', example: 'Excellent work! Well-structured code and comprehensive documentation.' }
            }
        }
    })
    @ApiResponse({
        status: 404,
        description: 'Feedback not found'
    })
    async getFeedback(@Param('studentId', ParseUUIDPipe) studentId: string, @Param('assignmentId', ParseUUIDPipe) assignmentId: string) {
        const feedback = await this.gradesService.getFeedback(studentId, assignmentId);
        if (!feedback) {
            throw new NotFoundException('Feedback not found');
        }
        return {
            message: 'Feedback retrieved successfully',
            data: feedback
        };
    }
}
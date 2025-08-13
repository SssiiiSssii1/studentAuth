import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseUUIDPipe,
    Post,
    Put,
    Query,
} from '@nestjs/common'
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger'
import { Paginate } from '@src/common/decorators/paginate'
import { SwaggerDocumentationPaginationQuery } from '@src/common/decorators/swagger-paginate-decorator'
import { Pagination } from '@src/common/dtos'
import { AssignmentFilterDto } from '../dtos/assignment-filter.dto'
import { CreateAssignmentDto } from '../dtos/create-assignment.dto'
import { UpdateAssDto } from '../dtos/update-assignment.dto'
import { AssignmentService } from '../services/assignment.service'

@ApiTags('assignments')
@Controller('assignments')
export class AssignmentController {
    constructor(private assignmentService: AssignmentService) { }

    @Post()
    @ApiOperation({
        summary: 'Create a new assignment',
        description:
            'Creates a new assignment with the provided details including title, requirements, and dates',
    })
    @ApiBody({
        description: 'Assignment details',
        type: CreateAssignmentDto,
    })
    @ApiResponse({
        status: 201,
        description: 'Assignment created successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Assignment created successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'uuid-string' },
                        title: { type: 'string', example: 'Final Project Assignment' },
                        requirements: { type: 'string', example: 'Must include user authentication' },
                        scheduledProgramId: { type: 'string', example: 'program-uuid-123' },
                        startDate: { type: 'string', format: 'date-time' },
                        endDate: { type: 'string', format: 'date-time' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request - Invalid input data',
    })
    @ApiResponse({
        status: 409,
        description: 'Conflict - Assignment title already exists',
    })
    @ApiResponse({
        status: 404,
        description: 'Not found - Scheduled program or instructor not found',
    })
    async createAssignment(@Body() createAssignmentDto: CreateAssignmentDto) {
        return await this.assignmentService.addAssignment(createAssignmentDto)
    }

    @Get()
    @SwaggerDocumentationPaginationQuery()
    @ApiOperation({
        summary: 'Get assignments with pagination and filtering',
        description:
            'Retrieve a paginated list of assignments. Supports optional filtering by title, scheduled program, and creator.',
    })
    @ApiResponse({ status: 200, description: 'Assignments fetched successfully' })
    async findAllAssignments(
        @Paginate({ defaultSortKey: 'startDate', defaultSortDirection: 'ASC' }) pagination: Pagination,
        @Query() filter: AssignmentFilterDto,
    ) {
        return await this.assignmentService.findAllWithPagination(
            filter.toWhereClause(),
            ['scheduledProgram', 'createdBy'],
            pagination,
        )
    }

    @Put(':id')
    @ApiOperation({
        summary: 'Update an assignment',
        description:
            'Updates an existing assignment by ID with new details. All fields are optional - only provided fields will be updated.',
    })
    @ApiParam({
        name: 'id',
        description: 'Assignment ID (UUID format)',
        type: 'string',
        format: 'uuid',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiBody({
        description: 'Updated assignment details',
        type: UpdateAssDto,
    })
    @ApiResponse({
        status: 200,
        description: 'Assignment updated successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Assignment updated successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'uuid-string' },
                        title: { type: 'string', example: 'Updated Final Project Assignment' },
                        requirements: { type: 'string', example: 'Updated requirements' },
                        scheduledProgramId: { type: 'string', example: 'program-uuid-123' },
                        startDate: { type: 'string', format: 'date-time' },
                        endDate: { type: 'string', format: 'date-time' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    })
    @ApiResponse({
        status: 404,
        description: 'Assignment not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request - Invalid input data or validation errors',
    })
    @ApiResponse({
        status: 409,
        description: 'Conflict - Assignment title already exists',
    })
    async editAssignment(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateAssignmentDto: UpdateAssDto,
    ) {
        return await this.assignmentService.editAssignment(id, updateAssignmentDto)
    }

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete an assignment',
        description: 'Deletes an existing assignment by ID',
    })
    @ApiParam({
        name: 'id',
        description: 'Assignment ID to delete',
        type: 'string',
        example: 'uuid-string',
    })
    @ApiResponse({
        status: 200,
        description: 'Assignment deleted successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Assignment deleted successfully' },
            },
        },
    })
    @ApiResponse({
        status: 404,
        description: 'Assignment not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request - Invalid UUID format',
    })
    async deleteAssignment(@Param('id', ParseUUIDPipe) id: string) {
        await this.assignmentService.deleteAssignment(id)
        return {
            message: 'Assignment deleted successfully',
        }
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Get assignment by ID',
        description:
            'Retrieves a specific assignment by its ID with complete details including relations',
    })
    @ApiParam({
        name: 'id',
        description: 'Assignment ID (UUID format)',
        type: 'string',
        format: 'uuid',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 200,
        description: 'Assignment fetched successfully',
        schema: {
            type: 'object',
            properties: {
                message: { type: 'string', example: 'Assignment fetched successfully' },
                data: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'uuid-string' },
                        title: { type: 'string', example: 'Final Project Assignment' },
                        requirements: { type: 'string', example: 'Must include user authentication' },
                        startDate: { type: 'string', format: 'date-time' },
                        endDate: { type: 'string', format: 'date-time' },
                        scheduledProgram: {
                            type: 'object',
                            properties: {
                                id: { type: 'string', example: 'program-uuid-123' },
                                title: { type: 'string', example: 'Web Development Program' },
                                start_date: { type: 'string', format: 'date-time' },
                                end_date: { type: 'string', format: 'date-time' },
                            },
                        },
                        createdBy: {
                            type: 'object',
                            properties: {
                                id: { type: 'string', example: 'instructor-uuid-123' },
                                name: { type: 'string', example: 'Dr. Ahmed Mohamed' },
                                email: { type: 'string', example: 'ahmed@example.com' },
                            },
                        },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
            },
        },
    })
    @ApiResponse({
        status: 404,
        description: 'Assignment not found',
    })
    @ApiResponse({
        status: 400,
        description: 'Bad request - Invalid UUID format',
    })
    async findAssignmentById(@Param('id', ParseUUIDPipe) id: string) {
        return this.assignmentService.findAssignmentWithSubmissions(id)
    }
}

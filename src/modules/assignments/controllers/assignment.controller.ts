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
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger'
import { MessageResponseSchema, SmartResponse } from '@common/smart-docs'
import { Paginate } from '@src/common/decorators/paginate'
import { SwaggerDocumentationPaginationQuery } from '@src/common/decorators/swagger-paginate-decorator'
import { Pagination } from '@src/common/dtos'
import { AssignmentPaginatedResponseDto } from '../dtos/assignment-paginated-response.dto'
import { AssignmentResponseSchema } from '../dtos/assignment-response.schema'
import { AssignmentWithSubmissionsDto } from '../dtos/assignment-with-submissions.dto'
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
    @ApiBody({ description: 'Assignment details', type: CreateAssignmentDto })
    @SmartResponse({ success: AssignmentResponseSchema, successStatus: 201, successDescription: 'Assignment created successfully', includeCommonErrors: true })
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
    @SmartResponse({ success: AssignmentPaginatedResponseDto, successDescription: 'Assignments fetched successfully', includeCommonErrors: true })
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
    @ApiBody({ description: 'Updated assignment details', type: UpdateAssDto })
    @SmartResponse({ success: AssignmentResponseSchema, successDescription: 'Assignment updated successfully', includeCommonErrors: true })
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
    @SmartResponse({ success: MessageResponseSchema, successDescription: 'Assignment deleted successfully', includeCommonErrors: true })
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
    @SmartResponse({ success: AssignmentWithSubmissionsDto, successDescription: 'Assignment fetched successfully', includeCommonErrors: true })
    async findAssignmentById(@Param('id', ParseUUIDPipe) id: string) {
        return this.assignmentService.findAssignmentWithSubmissions(id)
    }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'
import {
  FilterQuery,
  Paginate,
  Roles,
  SwaggerDocumentationPaginationQuery,
} from '@src/common/decorators'
import { Pagination } from '@src/common/dtos/pagination.dto'
import { Role } from '@src/common/enums/role.enum'
import { RolesGuard } from '@src/common/guards/roles.guard'
import { MessageResponseSchema, SmartResponse } from '@src/common/smart-docs'
import { CreateInstructorDto } from '@src/modules/auth/dtos/create-instructor.dto'
import {
  InstructorFilterDto,
  InstructorPaginatedResponseDto,
  InstructorResponseSchema,
  UpdateInstructorDto,
} from '../dtos'
import { InstructorService } from '../services/instructor.service'

@ApiTags('instructors')
@Controller('instructors')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
export class InstructorController {
  constructor(private readonly instructorService: InstructorService) { }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get all instructors with pagination and filtering',
    description:
      'Retrieve a paginated list of instructors with optional filtering by name or email',
  })
  @SmartResponse({
    success: InstructorPaginatedResponseDto,
    successDescription: 'Successfully retrieved paginated instructors',
    includeCommonErrors: true,
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllInstructors(
    @Paginate({ defaultSortKey: 'created_at', defaultSortDirection: 'DESC' })
    pagination: Pagination,
    @FilterQuery(InstructorFilterDto) filter: InstructorFilterDto,
  ): Promise<InstructorPaginatedResponseDto> {
    return this.instructorService.findAllInstructors(filter, pagination)
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Create a new instructor',
    description:
      'Create a new instructor with the provided information. NOTE: This endpoint will be removed in the future - use instructor auth flow instead.',
  })
  @ApiBody({ type: CreateInstructorDto })
  @SmartResponse({
    success: InstructorResponseSchema,
    successStatus: 201,
    successDescription: 'Instructor created successfully',
    errors: [{ status: 409, description: 'Conflict - Instructor with this email already exists' }],
    includeCommonErrors: true,
  })
  async createInstructor(@Body() createInstructorDto: CreateInstructorDto) {
    // Note: This endpoint is marked as temporary for frontend convenience
    // TODO: Remove this endpoint in the future - use instructor auth flow instead
    return this.instructorService.createInstructor(createInstructorDto)
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @ApiOperation({
    summary: 'Get instructor by id',
    description: 'Retrieve a specific instructor by their unique identifier',
  })
  @SmartResponse({
    success: InstructorResponseSchema,
    successDescription: 'The found instructor',
    includeCommonErrors: true,
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.instructorService.findInstructorById(id)
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Update instructor',
    description: 'Update an existing instructor with new information',
  })
  @ApiBody({ type: UpdateInstructorDto })
  @SmartResponse({
    success: InstructorResponseSchema,
    successDescription: 'The instructor has been successfully updated.',
    includeCommonErrors: true,
  })
  async updateInstructor(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateInstructorDto: UpdateInstructorDto,
  ) {
    return this.instructorService.updateInstructor(id, updateInstructorDto)
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Delete instructor',
    description: 'Soft delete an instructor by ID',
  })
  @SmartResponse({
    success: MessageResponseSchema,
    successDescription: 'The instructor has been successfully deleted.',
    includeCommonErrors: true,
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.instructorService.deleteInstructor(id)
    return { message: 'Instructor deleted successfully' }
  }
}

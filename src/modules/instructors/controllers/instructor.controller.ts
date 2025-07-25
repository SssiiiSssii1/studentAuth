import { CacheTTL, Paginate, Roles, SwaggerDocumentationPaginationQuery } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { Role } from '@common/enums'
import { AccessTokenGuard, RolesGuard } from '@common/guards'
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
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { CreateInstructorDto, InstructorFilterDto, UpdateInstructorDto } from '../dtos'
import { InstructorEntity } from '../entities/instructor.entity'
import { InstructorService } from '../services/instructor.service'

@ApiTags('instructors')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('instructors')
export class InstructorController {
  constructor(private readonly instructorService: InstructorService) { }

  @Get()
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get all instructors with pagination and filtering',
    description:
      'Retrieve a paginated list of instructors with optional filtering by name or email',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved paginated instructors',
    schema: {
      type: 'object',
      properties: {
        totalCount: { type: 'number', example: 20 },
        pages: { type: 'number', example: 2 },
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/InstructorEntity' },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllInstructors(
    @Paginate() pagination: Pagination,
    @Query() filter: InstructorFilterDto,
  ): Promise<{ totalCount: number; pages: number; items: InstructorEntity[] }> {
    return this.instructorService.findFilteredInstructors(filter, pagination)
  }

  @Get(':id')
  @CacheTTL(60 * 60 * 1000) // 1 hour
  @ApiOperation({
    summary: 'Get instructor by id',
    description: 'Retrieve a specific instructor by their unique identifier',
  })
  @ApiResponse({
    status: 200,
    type: InstructorEntity,
    description: 'The found instructor',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid UUID format',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @ApiResponse({
    status: 404,
    description: 'Instructor not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<InstructorEntity> {
    return this.instructorService.findOneBy({ id })
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new instructor',
    description: 'Create a new instructor with the provided information',
  })
  @ApiBody({ type: CreateInstructorDto })
  @ApiResponse({
    status: 201,
    description: 'Instructor created successfully',
    type: InstructorEntity,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid input data or validation errors',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Instructor with this email already exists',
  })
  async createInstructor(@Body() createDto: CreateInstructorDto): Promise<InstructorEntity> {
    return this.instructorService.createInstructor(createDto)
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update instructor',
    description: 'Update an existing instructor with new information',
  })
  @ApiBody({ type: UpdateInstructorDto })
  @ApiResponse({
    status: 200,
    type: InstructorEntity,
    description: 'The instructor has been successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid UUID format or validation errors',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @ApiResponse({
    status: 404,
    description: 'Instructor not found',
  })
  async updateInstructor(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateInstructorDto,
  ): Promise<InstructorEntity> {
    return this.instructorService.updateInstructor(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete instructor',
    description: 'Soft delete an instructor by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'The instructor has been successfully deleted.',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Instructor deleted successfully' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid UUID format',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @ApiResponse({
    status: 404,
    description: 'Instructor not found',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    const conditions: FindOptionsWhere<InstructorEntity> = {
      id,
    } as FindOptionsWhere<InstructorEntity>
    await this.instructorService.softDeleteBy(conditions)
    return { message: 'Instructor deleted successfully' }
  }

  @Get('search/name/:name')
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({
    summary: 'Search instructors by name',
    description: 'Search for instructors whose names contain the specified string',
  })
  @ApiResponse({
    status: 200,
    description: 'Instructors found successfully',
    type: [InstructorEntity],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  async searchInstructorsByName(@Param('name') name: string): Promise<InstructorEntity[]> {
    return this.instructorService.findInstructorsByName(name)
  }
}

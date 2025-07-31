import { CacheTTL, Paginate, Roles, SwaggerDocumentationPaginationQuery } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { Role } from '@common/enums'
import { RolesGuard } from '@common/guards'
import { SmartResponse } from '@common/smart-docs'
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
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { CreateInstructorDto, InstructorFilterDto, InstructorPaginatedResponseDto, InstructorResponseSchema, UpdateInstructorDto } from '../dtos'
import { InstructorEntity } from '../entities/instructor.entity'
import { InstructorService } from '../services/instructor.service'

@ApiTags('instructors')
@ApiBearerAuth()
@UseGuards(RolesGuard)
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
  @SmartResponse({
    success: InstructorPaginatedResponseDto,
    successDescription: 'Successfully retrieved paginated instructors',
    includeCommonErrors: true,
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllInstructors(
    @Paginate() pagination: Pagination,
    @Query() filter: InstructorFilterDto,
  ): Promise<InstructorPaginatedResponseDto> {
    return this.instructorService.findFilteredInstructors(filter, pagination) as any
  }

  @Get(':id')
  @CacheTTL(60 * 60 * 1000) // 1 hour
  @ApiOperation({
    summary: 'Get instructor by id',
    description: 'Retrieve a specific instructor by their unique identifier',
  })
  @SmartResponse({
    success: InstructorResponseSchema,
    successDescription: 'The found instructor',
    includeCommonErrors: true,
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<InstructorResponseSchema> {
    return this.instructorService.findOneBy({ id }) as any
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new instructor',
    description: 'Create a new instructor with the provided information',
  })
  @ApiBody({ type: CreateInstructorDto })
  @SmartResponse({
    success: InstructorResponseSchema,
    successStatus: 201,
    successDescription: 'Instructor created successfully',
    errors: [{ status: 409, description: 'Conflict - Instructor with this email already exists' }],
    includeCommonErrors: true,
  })
  async createInstructor(@Body() createDto: CreateInstructorDto): Promise<InstructorResponseSchema> {
    return this.instructorService.createInstructor(createDto) as any
  }

  @Put(':id')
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
    @Body() updateDto: UpdateInstructorDto,
  ): Promise<InstructorResponseSchema> {
    return this.instructorService.updateInstructor(id, updateDto) as any
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete instructor',
    description: 'Soft delete an instructor by ID',
  })
  @SmartResponse({
    success: Object,
    successDescription: 'The instructor has been successfully deleted.',
    includeCommonErrors: true,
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
  @SmartResponse({
    success: InstructorResponseSchema,
    successDescription: 'Instructors found successfully',
    includeCommonErrors: true,
  })
  async searchInstructorsByName(@Param('name') name: string): Promise<InstructorResponseSchema[]> {
    return this.instructorService.findInstructorsByName(name) as any
  }
}

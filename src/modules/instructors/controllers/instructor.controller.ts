import { FilterQuery, Paginate } from '@common/decorators'
import { Pagination } from '@common/dtos'
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common'
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import {
  CreateInstructorDto,
  InstructorFilterDto,
  UpdateInstructorDto,
} from '../dtos'
import { InstructorEntity } from '../entities/instructor.entity'
import { InstructorService } from '../services/instructor.service'

@ApiTags('Instructors')
@Controller('instructors')
export class InstructorController {
  constructor(private readonly instructorService: InstructorService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new instructor' })
  @ApiBody({ type: CreateInstructorDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Instructor created successfully',
    type: InstructorEntity,
  })
  async createInstructor(
    @Body() createDto: CreateInstructorDto,
  ): Promise<InstructorEntity> {
    return await this.instructorService.createInstructor(createDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get all instructors with pagination and filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Instructors retrieved successfully',
    type: [InstructorEntity],
  })
  async getAllInstructors(
    @FilterQuery() filter: InstructorFilterDto,
    @Paginate() pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: InstructorEntity[] }> {
    return await this.instructorService.findFilteredInstructors(filter, pagination)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get instructor by ID' })
  @ApiParam({ name: 'id', description: 'Instructor ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Instructor retrieved successfully',
    type: InstructorEntity,
  })
  async getInstructorById(@Param('id') id: string): Promise<InstructorEntity> {
    return await this.instructorService.findOneBy({ id })
  }

  @Get('search/name/:name')
  @ApiOperation({ summary: 'Search instructors by name' })
  @ApiParam({ name: 'name', description: 'Instructor name to search' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Instructors found successfully',
    type: [InstructorEntity],
  })
  async searchInstructorsByName(@Param('name') name: string): Promise<InstructorEntity[]> {
    return await this.instructorService.findInstructorsByName(name)
  }

  @Get('search/email/:email')
  @ApiOperation({ summary: 'Search instructors by email' })
  @ApiParam({ name: 'email', description: 'Instructor email to search' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Instructors found successfully',
    type: [InstructorEntity],
  })
  async searchInstructorsByEmail(@Param('email') email: string): Promise<InstructorEntity[]> {
    return await this.instructorService.findInstructorsByEmail(email)
  }

  @Get('email/:email')
  @ApiOperation({ summary: 'Get instructor by email' })
  @ApiParam({ name: 'email', description: 'Instructor email' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Instructor retrieved successfully',
    type: InstructorEntity,
  })
  async getInstructorByEmail(@Param('email') email: string): Promise<InstructorEntity | null> {
    return await this.instructorService.findInstructorByEmail(email)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update instructor by ID' })
  @ApiParam({ name: 'id', description: 'Instructor ID' })
  @ApiBody({ type: UpdateInstructorDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Instructor updated successfully',
    type: InstructorEntity,
  })
  async updateInstructor(
    @Param('id') id: string,
    @Body() updateDto: UpdateInstructorDto,
  ): Promise<InstructorEntity> {
    return await this.instructorService.updateInstructor(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete instructor by ID' })
  @ApiParam({ name: 'id', description: 'Instructor ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Instructor deleted successfully',
  })
  async deleteInstructor(@Param('id') id: string): Promise<void> {
    await this.instructorService.softDeleteBy({ id })
  }
} 
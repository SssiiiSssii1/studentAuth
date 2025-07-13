import { FilterQuery, Paginate } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { ScheduledProgramStatus } from '@common/enums'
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
  CreateScheduledProgramDto,
  ScheduledProgramFilterDto,
  UpdateScheduledProgramDto,
} from '../dtos'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramService } from '../services/scheduled-program.service'

@ApiTags('Scheduled Programs')
@Controller('scheduled-programs')
export class ScheduledProgramController {
  constructor(private readonly scheduledProgramService: ScheduledProgramService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new scheduled program' })
  @ApiBody({ type: CreateScheduledProgramDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Scheduled program created successfully',
    type: ScheduledProgramEntity,
  })
  async createScheduledProgram(
    @Body() createDto: CreateScheduledProgramDto,
  ): Promise<ScheduledProgramEntity> {
    return await this.scheduledProgramService.createScheduledProgram(createDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get all scheduled programs with pagination and filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled programs retrieved successfully',
    type: [ScheduledProgramEntity],
  })
  async getAllScheduledPrograms(
    @FilterQuery() filter: ScheduledProgramFilterDto,
    @Paginate() pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: ScheduledProgramEntity[] }> {
    return await this.scheduledProgramService.findFilteredScheduledPrograms(filter, pagination)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get scheduled program by ID' })
  @ApiParam({ name: 'id', description: 'Scheduled program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled program retrieved successfully',
    type: ScheduledProgramEntity,
  })
  async getScheduledProgramById(@Param('id') id: string): Promise<ScheduledProgramEntity> {
    return await this.scheduledProgramService.findOneBy({ id })
  }

  @Get('status/:status')
  @ApiOperation({ summary: 'Get scheduled programs by status' })
  @ApiParam({
    name: 'status',
    description: 'Program status',
    enum: ScheduledProgramStatus,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled programs retrieved successfully',
    type: [ScheduledProgramEntity],
  })
  async getScheduledProgramsByStatus(
    @Param('status') status: ScheduledProgramStatus,
  ): Promise<ScheduledProgramEntity[]> {
    return await this.scheduledProgramService.findScheduledProgramsByStatus(status)
  }

  @Get('program/:programId')
  @ApiOperation({ summary: 'Get scheduled programs by base program ID' })
  @ApiParam({ name: 'programId', description: 'Base program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled programs retrieved successfully',
    type: [ScheduledProgramEntity],
  })
  async getScheduledProgramsByProgram(
    @Param('programId') programId: string,
  ): Promise<ScheduledProgramEntity[]> {
    return await this.scheduledProgramService.findScheduledProgramsByProgram(programId)
  }

  @Get('instructor/:instructorId')
  @ApiOperation({ summary: 'Get scheduled programs by instructor ID' })
  @ApiParam({ name: 'instructorId', description: 'Instructor ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled programs retrieved successfully',
    type: [ScheduledProgramEntity],
  })
  async getScheduledProgramsByInstructor(
    @Param('instructorId') instructorId: string,
  ): Promise<ScheduledProgramEntity[]> {
    return await this.scheduledProgramService.findScheduledProgramsByInstructor(instructorId)
  }

  @Get('active/programs')
  @ApiOperation({ summary: 'Get all active scheduled programs' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Active scheduled programs retrieved successfully',
    type: [ScheduledProgramEntity],
  })
  async getActiveScheduledPrograms(): Promise<ScheduledProgramEntity[]> {
    return await this.scheduledProgramService.findActiveScheduledPrograms()
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update scheduled program by ID' })
  @ApiParam({ name: 'id', description: 'Scheduled program ID' })
  @ApiBody({ type: UpdateScheduledProgramDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled program updated successfully',
    type: ScheduledProgramEntity,
  })
  async updateScheduledProgram(
    @Param('id') id: string,
    @Body() updateDto: UpdateScheduledProgramDto,
  ): Promise<ScheduledProgramEntity> {
    return await this.scheduledProgramService.updateScheduledProgram(id, updateDto)
  }

  @Put(':id/instructors')
  @ApiOperation({ summary: 'Assign instructors to scheduled program' })
  @ApiParam({ name: 'id', description: 'Scheduled program ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        instructor_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of instructor IDs',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Instructors assigned successfully',
    type: ScheduledProgramEntity,
  })
  async assignInstructors(
    @Param('id') id: string,
    @Body() body: { instructor_ids: string[] },
  ): Promise<ScheduledProgramEntity> {
    return await this.scheduledProgramService.assignInstructors(id, body.instructor_ids)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete scheduled program by ID' })
  @ApiParam({ name: 'id', description: 'Scheduled program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled program deleted successfully',
  })
  async deleteScheduledProgram(@Param('id') id: string): Promise<void> {
    await this.scheduledProgramService.softDeleteBy({ id })
  }
} 
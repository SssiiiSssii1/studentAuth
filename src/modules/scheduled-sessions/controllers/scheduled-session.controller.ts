import { FilterQuery, Paginate } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { ScheduledSessionStatus } from '@common/enums'
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common'
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import {
  CreateScheduledSessionDto,
  ScheduledSessionFilterDto,
  UpdateScheduledSessionDto,
} from '../dtos'
import { ScheduledSessionEntity } from '../entities/scheduled-session.entity'
import { ScheduledSessionService } from '../services/scheduled-session.service'

@ApiTags('Scheduled Sessions')
@Controller('scheduled-sessions')
export class ScheduledSessionController {
  constructor(private readonly scheduledSessionService: ScheduledSessionService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new scheduled session' })
  @ApiBody({ type: CreateScheduledSessionDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Scheduled session created successfully',
    type: ScheduledSessionEntity,
  })
  async createScheduledSession(
    @Body() createDto: CreateScheduledSessionDto,
  ): Promise<ScheduledSessionEntity> {
    return await this.scheduledSessionService.createScheduledSession(createDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get all scheduled sessions with pagination and filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled sessions retrieved successfully',
    type: [ScheduledSessionEntity],
  })
  async getAllScheduledSessions(
    @FilterQuery() filter: ScheduledSessionFilterDto,
    @Paginate() pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: ScheduledSessionEntity[] }> {
    return await this.scheduledSessionService.findFilteredScheduledSessions(filter, pagination)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get scheduled session by ID' })
  @ApiParam({ name: 'id', description: 'Scheduled session ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled session retrieved successfully',
    type: ScheduledSessionEntity,
  })
  async getScheduledSessionById(@Param('id') id: string): Promise<ScheduledSessionEntity> {
    return await this.scheduledSessionService.findOneBy({ id })
  }

  @Get('status/:status')
  @ApiOperation({ summary: 'Get scheduled sessions by status' })
  @ApiParam({
    name: 'status',
    description: 'Session status',
    enum: ScheduledSessionStatus,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled sessions retrieved successfully',
    type: [ScheduledSessionEntity],
  })
  async getScheduledSessionsByStatus(
    @Param('status') status: ScheduledSessionStatus,
  ): Promise<ScheduledSessionEntity[]> {
    return await this.scheduledSessionService.findScheduledSessionsByStatus(status)
  }

  @Get('program/:programId')
  @ApiOperation({ summary: 'Get scheduled sessions by scheduled program ID' })
  @ApiParam({ name: 'programId', description: 'Scheduled program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled sessions retrieved successfully',
    type: [ScheduledSessionEntity],
  })
  async getScheduledSessionsByProgram(
    @Param('programId') programId: string,
  ): Promise<ScheduledSessionEntity[]> {
    return await this.scheduledSessionService.findScheduledSessionsByProgram(programId)
  }

  @Get('session/:sessionId')
  @ApiOperation({ summary: 'Get scheduled sessions by base session ID' })
  @ApiParam({ name: 'sessionId', description: 'Base session ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled sessions retrieved successfully',
    type: [ScheduledSessionEntity],
  })
  async getScheduledSessionsBySession(
    @Param('sessionId') sessionId: string,
  ): Promise<ScheduledSessionEntity[]> {
    return await this.scheduledSessionService.findScheduledSessionsBySession(sessionId)
  }

  @Get('date/by-date')
  @ApiOperation({ summary: 'Get scheduled sessions by specific date' })
  @ApiQuery({
    name: 'date',
    description: 'Date in ISO format (YYYY-MM-DD)',
    example: '2024-01-20',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled sessions retrieved successfully',
    type: [ScheduledSessionEntity],
  })
  async getScheduledSessionsByDate(
    @Query('date') dateString: string,
  ): Promise<ScheduledSessionEntity[]> {
    const date = new Date(dateString)
    return await this.scheduledSessionService.findScheduledSessionsByDate(date)
  }

  @Get('upcoming/sessions')
  @ApiOperation({ summary: 'Get upcoming scheduled sessions' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Upcoming scheduled sessions retrieved successfully',
    type: [ScheduledSessionEntity],
  })
  async getUpcomingScheduledSessions(): Promise<ScheduledSessionEntity[]> {
    return await this.scheduledSessionService.findUpcomingScheduledSessions()
  }

  @Get('ongoing/sessions')
  @ApiOperation({ summary: 'Get ongoing scheduled sessions' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Ongoing scheduled sessions retrieved successfully',
    type: [ScheduledSessionEntity],
  })
  async getOngoingScheduledSessions(): Promise<ScheduledSessionEntity[]> {
    return await this.scheduledSessionService.findOngoingScheduledSessions()
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update scheduled session by ID' })
  @ApiParam({ name: 'id', description: 'Scheduled session ID' })
  @ApiBody({ type: UpdateScheduledSessionDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled session updated successfully',
    type: ScheduledSessionEntity,
  })
  async updateScheduledSession(
    @Param('id') id: string,
    @Body() updateDto: UpdateScheduledSessionDto,
  ): Promise<ScheduledSessionEntity> {
    return await this.scheduledSessionService.updateScheduledSession(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete scheduled session by ID' })
  @ApiParam({ name: 'id', description: 'Scheduled session ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Scheduled session deleted successfully',
  })
  async deleteScheduledSession(@Param('id') id: string): Promise<void> {
    await this.scheduledSessionService.softDeleteBy({ id })
  }
} 
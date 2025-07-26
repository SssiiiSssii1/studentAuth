import { CacheTTL, Roles } from '@common/decorators'
import { Role, ScheduledSessionStatus } from '@common/enums'
import { AccessTokenGuard, RolesGuard } from '@common/guards'
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { UpdateScheduledSessionDto } from '../dtos'
import { ScheduledSessionEntity } from '../entities/scheduled-session.entity'
import { ScheduledSessionService } from '../services/scheduled-session.service'

@ApiTags('scheduled-sessions')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('scheduled-sessions')
export class ScheduledSessionController {
  constructor(private readonly scheduledSessionService: ScheduledSessionService) { }

  // @Get()
  // @CacheTTL(15 * 60 * 1000) // 15 minutes
  // @ApiOperation({
  //   summary: 'Get all scheduled sessions with pagination and filtering (lightweight)',
  // })
  // @ApiResponse({
  //   status: 200,
  //   type: ScheduledSessionSummaryDto,
  //   isArray: true,
  //   description: 'List of scheduled sessions with essential information only',
  // })
  // @SwaggerDocumentationPaginationQuery()
  // async findAllScheduledSessions(
  //   @Paginate() pagination: Pagination,
  //   @Query() filter: ScheduledSessionFilterDto,
  // ) {
  //   return await this.scheduledSessionService.findAllSummary(filter, pagination)
  // }

  // @Get(':id')
  // @CacheTTL(30 * 60 * 1000) // 30 minutes
  // @ApiOperation({ summary: 'Get scheduled session by id with complete details' })
  // @ApiResponse({
  //   status: 200,
  //   type: ScheduledSessionDetailDto,
  //   description: 'The found scheduled session with complete information',
  // })
  // @ApiResponse({ status: 404, description: 'Scheduled session not found' })
  // async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ScheduledSessionDetailDto> {
  //   return await this.scheduledSessionService.findOneDetail(id)
  // }

  // @Get(':id/full')
  // @CacheTTL(60 * 60 * 1000) // 60 minutes
  // @ApiOperation({ summary: 'Get scheduled session with all original data (for admin)' })
  // @ApiResponse({
  //   status: 200,
  //   type: ScheduledSessionEntity,
  //   description: 'The found scheduled session with all original data',
  // })
  // @ApiResponse({ status: 404, description: 'Scheduled session not found' })
  // async findOneFull(@Param('id', ParseUUIDPipe) id: string): Promise<ScheduledSessionEntity> {
  //   return await this.scheduledSessionService.findOneBy({ id })
  // }

  // @Post()
  // @ApiOperation({ summary: 'Create a new scheduled session' })
  // @ApiBody({ type: CreateScheduledSessionDto })
  // @ApiResponse({
  //   status: 201,
  //   description: 'Scheduled session created successfully',
  //   type: ScheduledSessionEntity,
  // })
  // async createScheduledSession(
  //   @Body() createDto: CreateScheduledSessionDto,
  // ): Promise<ScheduledSessionEntity> {
  //   return this.scheduledSessionService.createScheduledSession(createDto)
  // }

  @Put(':id')
  @ApiOperation({
    summary: 'Update scheduled session',
    description: 'Update an existing scheduled session with new scheduling information',
  })
  @ApiBody({ type: UpdateScheduledSessionDto })
  @ApiResponse({
    status: 200,
    type: ScheduledSessionEntity,
    description: 'The scheduled session has been successfully updated.',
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
    description: 'Scheduled session not found',
  })
  async updateScheduledSession(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateScheduledSessionDto,
  ): Promise<ScheduledSessionEntity> {
    return this.scheduledSessionService.updateScheduledSession(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete scheduled session',
    description: 'Soft delete a scheduled session by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'The scheduled session has been successfully deleted.',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Scheduled session deleted successfully' },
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
    description: 'Scheduled session not found',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    const conditions: FindOptionsWhere<ScheduledSessionEntity> = {
      id,
    } as FindOptionsWhere<ScheduledSessionEntity>
    await this.scheduledSessionService.softDeleteBy(conditions)
    return { message: 'Scheduled session deleted successfully' }
  }

  @Get('status/:status')
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({
    summary: 'Get scheduled sessions by status',
    description: 'Retrieve all scheduled sessions filtered by their current status',
  })
  @ApiQuery({
    name: 'status',
    enum: ScheduledSessionStatus,
    description: 'Session status to filter by',
  })
  @ApiResponse({
    status: 200,
    description: 'Scheduled sessions retrieved successfully',
    type: [ScheduledSessionEntity],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  async getScheduledSessionsByStatus(
    @Param('status') status: ScheduledSessionStatus,
  ): Promise<ScheduledSessionEntity[]> {
    return this.scheduledSessionService.findScheduledSessionsByStatus(status)
  }
}

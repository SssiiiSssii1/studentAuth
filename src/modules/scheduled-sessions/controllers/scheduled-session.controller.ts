import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseInterceptors,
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
import { CacheTTL } from '../../../common/decorators/cacheKey.decorator'
import { Paginate } from '../../../common/decorators/paginate'
import { SwaggerDocumentationPaginationQuery } from '../../../common/decorators/swagger-paginate-decorator'
import { Pagination } from '../../../common/dtos'
import { ScheduledSessionStatus } from '../../../common/enums'
import { CustomCacheInterceptor } from '../../../common/interceptors/cache.interceptor'
import {
  CreateScheduledSessionDto,
  ScheduledSessionFilterDto,
  UpdateScheduledSessionDto,
  ScheduledSessionSummaryDto,
  ScheduledSessionDetailDto,
} from '../dtos'
import { ScheduledSessionEntity } from '../entities/scheduled-session.entity'
import { ScheduledSessionService } from '../services/scheduled-session.service'

@ApiTags('scheduled-sessions')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
@Controller('scheduled-sessions')
export class ScheduledSessionController {
  constructor(private readonly scheduledSessionService: ScheduledSessionService) { }

  @Get()
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({
    summary: 'Get all scheduled sessions with pagination and filtering (lightweight)',
  })
  @ApiResponse({
    status: 200,
    type: ScheduledSessionSummaryDto,
    isArray: true,
    description: 'List of scheduled sessions with essential information only',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllScheduledSessions(
    @Paginate() pagination: Pagination,
    @Query() filter: ScheduledSessionFilterDto,
  ) {
    return await this.scheduledSessionService.findAllSummary(filter, pagination)
  }

  @Get(':id')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({ summary: 'Get scheduled session by id with complete details' })
  @ApiResponse({
    status: 200,
    type: ScheduledSessionDetailDto,
    description: 'The found scheduled session with complete information',
  })
  @ApiResponse({ status: 404, description: 'Scheduled session not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ScheduledSessionDetailDto> {
    return await this.scheduledSessionService.findOneDetail(id)
  }

  @Get(':id/full')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(60 * 60 * 1000) // 60 minutes
  @ApiOperation({ summary: 'Get scheduled session with all original data (for admin)' })
  @ApiResponse({
    status: 200,
    type: ScheduledSessionEntity,
    description: 'The found scheduled session with all original data',
  })
  @ApiResponse({ status: 404, description: 'Scheduled session not found' })
  async findOneFull(@Param('id', ParseUUIDPipe) id: string): Promise<ScheduledSessionEntity> {
    return await this.scheduledSessionService.findOneBy({ id })
  }

  @Post()
  @ApiOperation({ summary: 'Create a new scheduled session' })
  @ApiBody({ type: CreateScheduledSessionDto })
  @ApiResponse({
    status: 201,
    description: 'Scheduled session created successfully',
    type: ScheduledSessionEntity,
  })
  async createScheduledSession(
    @Body() createDto: CreateScheduledSessionDto,
  ): Promise<ScheduledSessionEntity> {
    return this.scheduledSessionService.createScheduledSession(createDto)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update scheduled session' })
  @ApiResponse({
    status: 200,
    type: ScheduledSessionEntity,
    description: 'The scheduled session has been successfully updated.',
  })
  @ApiResponse({ status: 404, description: 'Scheduled session not found' })
  @ApiBody({ type: UpdateScheduledSessionDto })
  async updateScheduledSession(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateScheduledSessionDto,
  ) {
    return this.scheduledSessionService.updateScheduledSession(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete scheduled session' })
  @ApiResponse({
    status: 200,
    description: 'The scheduled session has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Scheduled session not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const conditions: FindOptionsWhere<ScheduledSessionEntity> = {
      id,
    } as FindOptionsWhere<ScheduledSessionEntity>
    return this.scheduledSessionService.softDeleteBy(conditions)
  }

  @Get('status/:status')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({ summary: 'Get scheduled sessions by status' })
  @ApiQuery({
    name: 'status',
    enum: ScheduledSessionStatus,
    description: 'Session status',
  })
  @ApiResponse({
    status: 200,
    description: 'Scheduled sessions retrieved successfully',
    type: [ScheduledSessionEntity],
  })
  async getScheduledSessionsByStatus(
    @Param('status') status: ScheduledSessionStatus,
  ): Promise<ScheduledSessionEntity[]> {
    return this.scheduledSessionService.findScheduledSessionsByStatus(status)
  }
}

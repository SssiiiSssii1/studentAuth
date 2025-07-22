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
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { CacheTTL } from '../../../common/decorators/cacheKey.decorator'
import { Paginate } from '../../../common/decorators/paginate'
import { SwaggerDocumentationPaginationQuery } from '../../../common/decorators/swagger-paginate-decorator'
import { Pagination } from '../../../common/dtos'
import { CustomCacheInterceptor } from '../../../common/interceptors/cache.interceptor'
import { CreateSessionDto, SessionFilterDto, UpdateSessionDto } from '../dtos'
import { SessionEntity } from '../entities/session.entity'
import { SessionService } from '../services/session.service'

@ApiTags('sessions')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
@Controller('sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) { }

  @Get()
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({ summary: 'Get all sessions with pagination and filtering' })
  @ApiResponse({
    status: 200,
    type: SessionEntity,
    isArray: true,
    description: 'List of sessions',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllSessions(@Paginate() pagination: Pagination, @Query() filter: SessionFilterDto) {
    return this.sessionService.findFilteredSessions(filter, pagination)
  }

  @Get(':id')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(60 * 60 * 1000) // 1 hour
  @ApiOperation({ summary: 'Get session by id with signed URLs for files' })
  @ApiResponse({
    status: 200,
    description: 'The found session with signed file URLs',
  })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.sessionService.findSessionWithSignedUrls(id)
  }

  @Post()
  @ApiOperation({ summary: 'Create a new session' })
  @ApiBody({ type: CreateSessionDto })
  @ApiResponse({
    status: 201,
    description: 'Session created successfully',
    type: SessionEntity,
  })
  async createSession(@Body() createDto: CreateSessionDto): Promise<SessionEntity> {
    return this.sessionService.createSession(createDto)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update session' })
  @ApiResponse({
    status: 200,
    type: SessionEntity,
    description: 'The session has been successfully updated.',
  })
  @ApiResponse({ status: 404, description: 'Session not found' })
  @ApiBody({ type: UpdateSessionDto })
  async updateSession(@Param('id', ParseUUIDPipe) id: string, @Body() updateDto: UpdateSessionDto) {
    return this.sessionService.updateSession(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete session' })
  @ApiResponse({
    status: 200,
    description: 'The session has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const conditions: FindOptionsWhere<SessionEntity> = {
      id,
    } as FindOptionsWhere<SessionEntity>
    return this.sessionService.softDeleteBy(conditions)
  }

  @Get('program/:programId')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({ summary: 'Get sessions by program ID' })
  @ApiResponse({
    status: 200,
    description: 'Sessions retrieved successfully',
    type: [SessionEntity],
  })
  async getSessionsByProgram(
    @Param('programId', ParseUUIDPipe) programId: string,
  ): Promise<SessionEntity[]> {
    return this.sessionService.findSessionsByProgram(programId)
  }

  @Put('reorder/:programId')
  @ApiOperation({
    summary: 'Reorder a single session within a program, automatically shifting others',
  })
  @ApiResponse({
    status: 200,
    description: 'Session reordered successfully',
  })
  @ApiResponse({ status: 404, description: 'Program or session not found' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          format: 'uuid',
          description: 'Session ID to reorder',
        },
        session_number: {
          type: 'number',
          description: 'New session number/position',
        },
      },
      required: ['id', 'session_number'],
    },
  })
  async reorderSession(
    @Param('programId', ParseUUIDPipe) programId: string,
    @Body('id') sessionId: string,
    @Body('session_number') newSessionNumber: number,
  ): Promise<{ success: boolean; message: string }> {
    await this.sessionService.reorderSingleSession(programId, sessionId, newSessionNumber)
    return {
      success: true,
      message: 'Session reordered successfully',
    }
  }
}

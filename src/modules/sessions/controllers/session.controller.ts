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
import { CreateSessionDto, SessionFilterDto, UpdateSessionDto } from '../dtos'
import { SessionEntity } from '../entities/session.entity'
import { SessionService } from '../services/session.service'

@ApiTags('Sessions')
@Controller('sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new session' })
  @ApiBody({ type: CreateSessionDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Session created successfully',
    type: SessionEntity,
  })
  async createSession(
    @Body() createDto: CreateSessionDto,
  ): Promise<SessionEntity> {
    return await this.sessionService.createSession(createDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get sessions with filtering and pagination' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sessions retrieved successfully',
    type: [SessionEntity],
  })
  async getSessions(
    @FilterQuery(SessionFilterDto) filter: SessionFilterDto,
    @Paginate() pagination: Pagination,
  ) {
    return await this.sessionService.findFilteredSessions(filter, pagination)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get session by ID' })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session retrieved successfully',
    type: SessionEntity,
  })
  async getSessionById(@Param('id') id: string): Promise<SessionEntity> {
    return await this.sessionService.findOneBy({ id })
  }

  @Get('program/:programId')
  @ApiOperation({ summary: 'Get sessions by program ID' })
  @ApiParam({ name: 'programId', description: 'Program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sessions retrieved successfully',
    type: [SessionEntity],
  })
  async getSessionsByProgram(
    @Param('programId') programId: string,
  ): Promise<SessionEntity[]> {
    return await this.sessionService.findSessionsByProgram(programId)
  }

  @Get('program/:programId/next-number')
  @ApiOperation({ summary: 'Get next available session number for a program' })
  @ApiParam({ name: 'programId', description: 'Program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Next session number retrieved successfully',
  })
  async getNextSessionNumber(
    @Param('programId') programId: string,
  ): Promise<{ next_session_number: number }> {
    const nextNumber = await this.sessionService.getNextSessionNumber(programId)
    return { next_session_number: nextNumber }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update session by ID' })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiBody({ type: UpdateSessionDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session updated successfully',
    type: SessionEntity,
  })
  async updateSession(
    @Param('id') id: string,
    @Body() updateDto: UpdateSessionDto,
  ): Promise<SessionEntity> {
    return await this.sessionService.updateSession(id, updateDto)
  }

  @Put('program/:programId/reorder')
  @ApiOperation({ summary: 'Reorder sessions within a program' })
  @ApiParam({ name: 'programId', description: 'Program ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        sessions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              session_number: { type: 'number' },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sessions reordered successfully',
  })
  async reorderSessions(
    @Param('programId') programId: string,
    @Body() body: { sessions: { id: string; session_number: number }[] },
  ): Promise<void> {
    return await this.sessionService.reorderSessions(programId, body.sessions)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete session by ID' })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session deleted successfully',
  })
  async deleteSession(@Param('id') id: string) {
    return await this.sessionService.softDeleteBy({ id })
  }
}

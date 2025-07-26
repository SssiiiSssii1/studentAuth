import { CacheTTL, Roles } from '@common/decorators'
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
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { CreateSessionDto, UpdateSessionDto } from '../dtos'
import { SessionEntity } from '../entities/session.entity'
import { SessionService } from '../services/session.service'

@ApiTags('sessions')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) { }

  @Get(':id')
  @CacheTTL(60 * 60 * 1000) // 1 hour
  @ApiOperation({
    summary: 'Get session by id with signed URLs for files',
    description: 'Retrieve a specific session with signed URLs for media files and materials',
  })
  @ApiResponse({
    status: 200,
    description: 'The found session with signed file URLs',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        created_at: { type: 'string', format: 'date-time' },
        updated_at: { type: 'string', format: 'date-time' },
        deleted_at: { type: 'string', format: 'date-time', nullable: true },
        session_number: { type: 'number' },
        title: { type: 'string' },
        description: { type: 'string' },
        thumbnail: { type: 'string', nullable: true },
        session_material: { type: 'object', nullable: true },
        program_id: { type: 'string', format: 'uuid' },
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
    description: 'Session not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<any> {
    return this.sessionService.findSessionWithSignedUrls(id)
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new session',
    description: 'Create a new session within a program',
  })
  @ApiBody({ type: CreateSessionDto })
  @ApiResponse({
    status: 201,
    description: 'Session created successfully',
    type: SessionEntity,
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
    status: 404,
    description: 'Program not found',
  })
  async createSession(@Body() createDto: CreateSessionDto): Promise<SessionEntity> {
    return this.sessionService.createSession(createDto)
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update session',
    description: 'Update an existing session with new information',
  })
  @ApiBody({ type: UpdateSessionDto })
  @ApiResponse({
    status: 200,
    type: SessionEntity,
    description: 'The session has been successfully updated.',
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
    description: 'Session not found',
  })
  async updateSession(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateSessionDto,
  ): Promise<SessionEntity> {
    return this.sessionService.updateSession(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete session',
    description: 'Soft delete a session by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'The session has been successfully deleted.',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Session deleted successfully' },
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
    description: 'Session not found',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    const conditions: FindOptionsWhere<SessionEntity> = {
      id,
    } as FindOptionsWhere<SessionEntity>
    await this.sessionService.softDeleteBy(conditions)
    return { message: 'Session deleted successfully' }
  }

  @Delete(':id/thumbnail')
  @ApiOperation({
    summary: 'Delete session thumbnail',
    description: 'Remove the thumbnail image from a session',
  })
  @ApiResponse({
    status: 200,
    description: 'Session thumbnail deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Session thumbnail deleted successfully' },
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
    description: 'Session not found',
  })
  async removeThumbnail(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    await this.sessionService.deleteFileField(id, 'thumbnail')
    return { message: 'Session thumbnail deleted successfully' }
  }

  @Get('program/:programId')
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get sessions by program ID',
    description: 'Retrieve all sessions belonging to a specific program',
  })
  @ApiResponse({
    status: 200,
    description: 'Sessions retrieved successfully',
    type: [SessionEntity],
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
    description: 'Program not found',
  })
  async getSessionsByProgram(
    @Param('programId', ParseUUIDPipe) programId: string,
  ): Promise<SessionEntity[]> {
    return this.sessionService.findSessionsByProgram(programId)
  }

  @Put('reorder/:programId')
  @ApiOperation({
    summary: 'Reorder a single session within a program, automatically shifting others',
    description:
      'Change the order of a session within a program, automatically adjusting other session numbers',
  })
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
  @ApiResponse({
    status: 200,
    description: 'Session reordered successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Session reordered successfully' },
      },
    },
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
    description: 'Program or session not found',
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

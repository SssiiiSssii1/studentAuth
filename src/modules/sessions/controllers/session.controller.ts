import { CacheTTL, Roles } from '@common/decorators'
import { Role } from '@common/enums'
import { RolesGuard } from '@common/guards'
import { SmartResponse } from '@common/smart-docs'
// import { ApiInlineArrayResponse } from '@common/smart-docs/decorators/inline-response.decorators' // Removed file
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
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { CreateSessionDto, SessionPaginatedResponseDto, SessionResponse, SessionResponseSchema, UpdateSessionDto } from '../dtos'
import { SessionEntity } from '../entities/session.entity'
import { SessionService } from '../services/session.service'

@ApiTags('sessions')
@ApiBearerAuth()
@UseGuards(RolesGuard)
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
  @SmartResponse({
    success: SessionResponseSchema,
    successDescription: 'The found session with signed file URLs',
    includeCommonErrors: true,
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<SessionResponseSchema> {
    return this.sessionService.findSessionWithSignedUrls(id) as any
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new session',
    description: 'Create a new session within a program',
  })
  @ApiBody({ type: CreateSessionDto })
  @SmartResponse({
    success: SessionResponseSchema,
    successStatus: 201,
    successDescription: 'Session created successfully',
    includeCommonErrors: true,
  })
  async createSession(@Body() createDto: CreateSessionDto): Promise<SessionResponseSchema> {
    return this.sessionService.createSession(createDto) as any
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update session',
    description: 'Update an existing session with new information',
  })
  @ApiBody({ type: UpdateSessionDto })
  @SmartResponse({
    success: SessionResponseSchema,
    successDescription: 'The session has been successfully updated.',
    includeCommonErrors: true,
  })
  async updateSession(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateSessionDto,
  ): Promise<SessionResponseSchema> {
    return this.sessionService.updateSession(id, updateDto) as any
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete session',
    description: 'Soft delete a session by ID',
  })
  @SmartResponse({
    success: Object,
    successDescription: 'The session has been successfully deleted.',
    includeCommonErrors: true,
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
  @SmartResponse({
    success: Object,
    successDescription: 'Session thumbnail deleted successfully',
    includeCommonErrors: true,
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
  @SmartResponse({
    success: SessionResponseSchema,
    isArray: true,
    successDescription: 'Sessions retrieved successfully',
    includeCommonErrors: true,
  })
  async getSessionsByProgram(
    @Param('programId', ParseUUIDPipe) programId: string,
  ): Promise<SessionResponseSchema[]> {
    return await this.sessionService.findSessionsByProgram(programId) as any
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
  @SmartResponse({
    success: Object,
    successDescription: 'Session reordered successfully',
    includeCommonErrors: true,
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

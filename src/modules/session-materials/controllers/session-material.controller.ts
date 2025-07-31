import { CacheTTL, Roles } from '@common/decorators'
import { Role } from '@common/enums'
import { RolesGuard } from '@common/guards'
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
import { SmartResponse } from '@common/smart-docs'
import { CreateSessionMaterialDto, SessionMaterialPaginatedResponseDto, SessionMaterialResponseSchema, UpdateSessionMaterialDto } from '../dtos'
import { SessionMaterialEntity } from '../entities/session-material.entity'
import { SessionMaterialService } from '../services/session-material.service'

@ApiTags('session-materials')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
@Controller('session-materials')
export class SessionMaterialController {
  constructor(private readonly sessionMaterialService: SessionMaterialService) { }

  @Post()
  @ApiOperation({
    summary: 'Create a new session material',
    description: 'Create session material with files for a specific session',
  })
  @ApiBody({ type: CreateSessionMaterialDto })
  @SmartResponse({
    success: SessionMaterialResponseSchema,
    successStatus: 201,
    successDescription: 'Session material created successfully',
    includeCommonErrors: true
  })
  async createSessionMaterial(
    @Body() createDto: CreateSessionMaterialDto,
  ): Promise<SessionMaterialResponseSchema> {
    return this.sessionMaterialService.createSessionMaterial(createDto) as any
  }

  @Put('session/:sessionId')
  @ApiOperation({
    summary: 'Update session material by session ID',
    description: 'Update existing session material for a specific session',
  })
  @ApiBody({ type: UpdateSessionMaterialDto })
  @SmartResponse({
    success: SessionMaterialResponseSchema,
    successDescription: 'The session material has been successfully updated.',
    includeCommonErrors: true
  })
  async updateSessionMaterial(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @Body() updateDto: UpdateSessionMaterialDto,
  ): Promise<SessionMaterialResponseSchema> {
    return this.sessionMaterialService.updateSessionMaterialBySessionId(sessionId, updateDto) as any
  }

  @Delete('file/:sessionId/:programId/:fileTitle')
  @ApiOperation({
    summary: 'Remove a file from session materials',
    description: 'Remove a specific file from session materials by file title',
  })
  @SmartResponse({
    success: Object,
    successDescription: 'File removed successfully from session materials',
    includeCommonErrors: true
  })
  async removeFileFromSession(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @Param('programId', ParseUUIDPipe) programId: string,
    @Param('fileTitle') fileTitle: string,
  ): Promise<{ success: boolean; message: string }> {
    return this.sessionMaterialService.removeFileFromSession(
      sessionId,
      programId,
      decodeURIComponent(fileTitle),
    ) as any
  }

  @Get('session/:sessionId')
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get session material by session ID',
    description: 'Retrieve session material and associated files for a specific session',
  })
  @SmartResponse({
    success: SessionMaterialResponseSchema,
    successDescription: 'Session material retrieved successfully',
    includeCommonErrors: true
  })
  async getSessionMaterialBySession(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
  ): Promise<SessionMaterialResponseSchema | null> {
    return this.sessionMaterialService.findMaterialBySession(sessionId) as any
  }
}

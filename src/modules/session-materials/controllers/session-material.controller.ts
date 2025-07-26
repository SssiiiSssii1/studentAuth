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
import { CreateSessionMaterialDto, UpdateSessionMaterialDto } from '../dtos'
import { SessionMaterialEntity } from '../entities/session-material.entity'
import { SessionMaterialService } from '../services/session-material.service'

@ApiTags('session-materials')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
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
  @ApiResponse({
    status: 201,
    description: 'Session material created successfully',
    type: SessionMaterialEntity,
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
    description: 'Session not found',
  })
  async createSessionMaterial(
    @Body() createDto: CreateSessionMaterialDto,
  ): Promise<SessionMaterialEntity> {
    return this.sessionMaterialService.createSessionMaterial(createDto)
  }

  @Put('session/:sessionId')
  @ApiOperation({
    summary: 'Update session material by session ID',
    description: 'Update existing session material for a specific session',
  })
  @ApiBody({ type: UpdateSessionMaterialDto })
  @ApiResponse({
    status: 200,
    type: SessionMaterialEntity,
    description: 'The session material has been successfully updated.',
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
    description: 'Session or session material not found',
  })
  async updateSessionMaterial(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @Body() updateDto: UpdateSessionMaterialDto,
  ): Promise<SessionMaterialEntity> {
    return this.sessionMaterialService.updateSessionMaterialBySessionId(sessionId, updateDto)
  }

  @Delete('file/:sessionId/:programId/:fileTitle')
  @ApiOperation({
    summary: 'Remove a file from session materials',
    description: 'Remove a specific file from session materials by file title',
  })
  @ApiResponse({
    status: 200,
    description: 'File removed successfully from session materials',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: {
          type: 'string',
          example: 'File "dummy-pdf_2.pdf" removed successfully from session materials',
        },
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
    description: 'Session, program, or file not found',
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
    )
  }

  @Get('session/:sessionId')
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get session material by session ID',
    description: 'Retrieve session material and associated files for a specific session',
  })
  @ApiResponse({
    status: 200,
    description: 'Session material retrieved successfully',
    type: SessionMaterialEntity,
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
    description: 'Session material not found',
  })
  async getSessionMaterialBySession(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
  ): Promise<SessionMaterialEntity | null> {
    return this.sessionMaterialService.findMaterialBySession(sessionId)
  }
}

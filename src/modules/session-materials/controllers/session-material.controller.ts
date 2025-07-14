import { FilterQuery, Paginate } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { SessionMaterialType } from '@common/enums'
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
  CreateSessionMaterialDto,
  SessionMaterialFilterDto,
  UpdateSessionMaterialDto,
} from '../dtos'
import { SessionMaterialEntity } from '../entities/session-material.entity'
import { SessionMaterialService } from '../services/session-material.service'

@ApiTags('Session Materials')
@Controller('session-materials')
export class SessionMaterialController {
  constructor(private readonly sessionMaterialService: SessionMaterialService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new session material' })
  @ApiBody({ type: CreateSessionMaterialDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Session material created successfully',
    type: SessionMaterialEntity,
  })
  async createSessionMaterial(
    @Body() createDto: CreateSessionMaterialDto,
  ): Promise<SessionMaterialEntity> {
    return await this.sessionMaterialService.createSessionMaterial(createDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get all session materials with pagination and filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session materials retrieved successfully',
    type: [SessionMaterialEntity],
  })
  async getAllSessionMaterials(
    @FilterQuery() filter: SessionMaterialFilterDto,
    @Paginate() pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: SessionMaterialEntity[] }> {
    return await this.sessionMaterialService.findFilteredSessionMaterials(filter, pagination)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get session material by ID' })
  @ApiParam({ name: 'id', description: 'Session material ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session material retrieved successfully',
    type: SessionMaterialEntity,
  })
  async getSessionMaterialById(@Param('id') id: string): Promise<SessionMaterialEntity> {
    return await this.sessionMaterialService.findOneBy({ id })
  }

  @Get('session/:sessionId')
  @ApiOperation({ summary: 'Get materials by session ID' })
  @ApiParam({ name: 'sessionId', description: 'Session ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session materials retrieved successfully',
    type: [SessionMaterialEntity],
  })
  async getMaterialsBySession(@Param('sessionId') sessionId: string): Promise<SessionMaterialEntity[]> {
    return await this.sessionMaterialService.findMaterialsBySession(sessionId)
  }

  @Get('type/:type')
  @ApiOperation({ summary: 'Get materials by type' })
  @ApiParam({
    name: 'type',
    description: 'Material type (file, video, link)',
    enum: SessionMaterialType,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session materials retrieved successfully',
    type: [SessionMaterialEntity],
  })
  async getMaterialsByType(@Param('type') type: SessionMaterialType): Promise<SessionMaterialEntity[]> {
    return await this.sessionMaterialService.findMaterialsByType(type)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update session material by ID' })
  @ApiParam({ name: 'id', description: 'Session material ID' })
  @ApiBody({ type: UpdateSessionMaterialDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session material updated successfully',
    type: SessionMaterialEntity,
  })
  async updateSessionMaterial(
    @Param('id') id: string,
    @Body() updateDto: UpdateSessionMaterialDto,
  ): Promise<SessionMaterialEntity> {
    return await this.sessionMaterialService.updateSessionMaterial(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete session material by ID' })
  @ApiParam({ name: 'id', description: 'Session material ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session material deleted successfully',
  })
  async deleteSessionMaterial(@Param('id') id: string): Promise<void> {
    await this.sessionMaterialService.softDeleteBy({ id })
  }
} 
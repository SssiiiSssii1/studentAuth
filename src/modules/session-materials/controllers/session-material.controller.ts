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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { CacheTTL } from '../../../common/decorators/cacheKey.decorator'
import { Paginate } from '../../../common/decorators/paginate'
import { SwaggerDocumentationPaginationQuery } from '../../../common/decorators/swagger-paginate-decorator'
import { Pagination } from '../../../common/dtos'
import { SessionMaterialType } from '../../../common/enums'
import { CustomCacheInterceptor } from '../../../common/interceptors/cache.interceptor'
import {
  CreateSessionMaterialDto,
  SessionMaterialFilterDto,
  UpdateSessionMaterialDto,
} from '../dtos'
import { SessionMaterialEntity } from '../entities/session-material.entity'
import { SessionMaterialService } from '../services/session-material.service'

@ApiTags('session-materials')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
@Controller('session-materials')
export class SessionMaterialController {
  constructor(
    private readonly sessionMaterialService: SessionMaterialService,
  ) { }

  @Get()
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get all session materials with pagination and filtering',
  })
  @ApiResponse({
    status: 200,
    type: SessionMaterialEntity,
    isArray: true,
    description: 'List of session materials',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllSessionMaterials(
    @Paginate() pagination: Pagination,
    @Query() filter: SessionMaterialFilterDto,
  ) {
    return this.sessionMaterialService.findFilteredSessionMaterials(
      filter,
      pagination,
    )
  }

  @Get(':id')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(60 * 60 * 1000) // 1 hour
  @ApiOperation({ summary: 'Get session material by id' })
  @ApiResponse({
    status: 200,
    type: SessionMaterialEntity,
    description: 'The found session material',
  })
  @ApiResponse({ status: 404, description: 'Session material not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.sessionMaterialService.findOneBy({ id })
  }

  @Post()
  @ApiOperation({ summary: 'Create a new session material' })
  @ApiBody({ type: CreateSessionMaterialDto })
  @ApiResponse({
    status: 201,
    description: 'Session material created successfully',
    type: SessionMaterialEntity,
  })
  async createSessionMaterial(
    @Body() createDto: CreateSessionMaterialDto,
  ): Promise<SessionMaterialEntity> {
    return this.sessionMaterialService.createSessionMaterial(createDto)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update session material' })
  @ApiResponse({
    status: 200,
    type: SessionMaterialEntity,
    description: 'The session material has been successfully updated.',
  })
  @ApiResponse({ status: 404, description: 'Session material not found' })
  @ApiBody({ type: UpdateSessionMaterialDto })
  async updateSessionMaterial(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateSessionMaterialDto,
  ) {
    return this.sessionMaterialService.updateSessionMaterial(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete session material' })
  @ApiResponse({
    status: 200,
    description: 'The session material has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Session material not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const conditions: FindOptionsWhere<SessionMaterialEntity> = {
      id,
    } as FindOptionsWhere<SessionMaterialEntity>
    return this.sessionMaterialService.softDeleteBy(conditions)
  }

  @Delete('file/:sessionId/:programId/:fileTitle')
  @ApiOperation({ summary: 'Remove a file from session materials' })
  @ApiResponse({
    status: 200,
    description: 'File removed successfully from session materials',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'File "dummy-pdf_2.pdf" removed successfully from session materials' },
      },
    },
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
      decodeURIComponent(fileTitle) // Decode URL-encoded file title
    )
  }

  @Get('session/:sessionId')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({ summary: 'Get session material by session ID' })
  @ApiResponse({
    status: 200,
    description: 'Session material retrieved successfully',
    type: SessionMaterialEntity,
  })
  async getSessionMaterialBySession(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
  ): Promise<SessionMaterialEntity | null> {
    return this.sessionMaterialService.findMaterialBySession(sessionId)
  }

  @Get('type/:type')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({ summary: 'Get session materials by type' })
  @ApiResponse({
    status: 200,
    description: 'Session materials retrieved successfully',
    type: [SessionMaterialEntity],
  })
  async getSessionMaterialsByType(
    @Param('type') type: SessionMaterialType,
  ): Promise<SessionMaterialEntity[]> {
    return this.sessionMaterialService.findMaterialsByType(type)
  }
}

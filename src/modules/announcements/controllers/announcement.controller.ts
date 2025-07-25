import { CacheTTL, Paginate, Roles, SwaggerDocumentationPaginationQuery } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { AnnouncementVisibility, Role } from '@common/enums'
import { AccessTokenGuard, RolesGuard } from '@common/guards'
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { AnnouncementFilterDto, CreateAnnouncementDto, UpdateAnnouncementDto } from '../dtos'
import { AnnouncementEntity } from '../entities/announcement.entity'
import { AnnouncementService } from '../services/announcement.service'

@ApiTags('announcements')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('announcements')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) { }

  @Get()
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({
    summary: 'Get all announcements with pagination and filtering',
    description: 'Retrieve a paginated list of announcements with optional filtering',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved paginated announcements',
    schema: {
      type: 'object',
      properties: {
        totalCount: { type: 'number', example: 15 },
        pages: { type: 'number', example: 2 },
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/AnnouncementEntity' },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllAnnouncements(
    @Paginate() pagination: Pagination,
    @Query() filter: AnnouncementFilterDto,
  ): Promise<{ totalCount: number; pages: number; items: AnnouncementEntity[] }> {
    return this.announcementService.findFilteredAnnouncements(filter, pagination)
  }

  @Get(':id')
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get announcement by id',
    description: 'Retrieve a specific announcement by its unique identifier',
  })
  @ApiResponse({
    status: 200,
    type: AnnouncementEntity,
    description: 'The found announcement',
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
    description: 'Announcement not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AnnouncementEntity> {
    return this.announcementService.findOneBy({ id })
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new announcement',
    description: 'Create a new announcement with the provided details',
  })
  @ApiBody({ type: CreateAnnouncementDto })
  @ApiResponse({
    status: 201,
    description: 'Announcement created successfully',
    type: AnnouncementEntity,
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
    status: 409,
    description: 'Conflict - Scheduled program already has an announcement',
  })
  async createAnnouncement(@Body() createDto: CreateAnnouncementDto): Promise<AnnouncementEntity> {
    return this.announcementService.createAnnouncement(createDto)
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update announcement',
    description: 'Update an existing announcement with new data',
  })
  @ApiBody({ type: UpdateAnnouncementDto })
  @ApiResponse({
    status: 200,
    type: AnnouncementEntity,
    description: 'The announcement has been successfully updated.',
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
    description: 'Announcement not found',
  })
  async updateAnnouncement(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateAnnouncementDto,
  ): Promise<AnnouncementEntity> {
    return this.announcementService.updateAnnouncement(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete announcement',
    description: 'Soft delete an announcement by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'The announcement has been successfully deleted.',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Announcement deleted successfully' },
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
    description: 'Announcement not found',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    const conditions: FindOptionsWhere<AnnouncementEntity> = {
      id,
    } as FindOptionsWhere<AnnouncementEntity>
    await this.announcementService.softDeleteBy(conditions)
    return { message: 'Announcement deleted successfully' }
  }

  @Get('visibility/:visibility')
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({ summary: 'Get announcements by visibility' })
  @ApiResponse({
    status: 200,
    description: 'Announcements retrieved successfully',
    type: [AnnouncementEntity],
  })
  async getAnnouncementsByVisibility(
    @Param('visibility') visibility: AnnouncementVisibility,
  ): Promise<AnnouncementEntity[]> {
    return this.announcementService.findAnnouncementsByVisibility(visibility)
  }

  @Get('scheduled-program/:scheduledProgramId')
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({ summary: 'Get announcements by scheduled program ID' })
  @ApiResponse({
    status: 200,
    description: 'Announcements retrieved successfully',
    type: [AnnouncementEntity],
  })
  async getAnnouncementsByScheduledProgram(
    @Param('scheduledProgramId', ParseUUIDPipe) scheduledProgramId: string,
  ): Promise<AnnouncementEntity | null> {
    return this.announcementService.findAnnouncementsByScheduledProgram(scheduledProgramId)
  }
}

import { CacheTTL, Paginate, Roles, SwaggerDocumentationPaginationQuery } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { AnnouncementVisibility, Role } from '@common/enums'
import { RolesGuard } from '@common/guards'
import { SmartResponse } from '@common/smart-docs'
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
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { AnnouncementFilterDto, AnnouncementPaginatedResponseDto, AnnouncementResponseSchema, CreateAnnouncementDto, UpdateAnnouncementDto } from '../dtos'
import { AnnouncementEntity } from '../entities/announcement.entity'
import { AnnouncementService } from '../services/announcement.service'

@ApiTags('announcements')
@ApiBearerAuth()
@UseGuards(RolesGuard)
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
  @SmartResponse({
    success: AnnouncementPaginatedResponseDto,
    successDescription: 'Successfully retrieved paginated announcements',
    includeCommonErrors: true,
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllAnnouncements(
    @Paginate() pagination: Pagination,
    @Query() filter: AnnouncementFilterDto,
  ): Promise<AnnouncementPaginatedResponseDto> {
    return this.announcementService.findFilteredAnnouncements(filter, pagination) as any
  }

  @Get(':id')
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get announcement by id',
    description: 'Retrieve a specific announcement by its unique identifier',
  })
  @SmartResponse({
    success: AnnouncementResponseSchema,
    successDescription: 'The found announcement',
    includeCommonErrors: true,
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AnnouncementResponseSchema> {
    return this.announcementService.findOneBy({ id }) as any
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new announcement',
    description: 'Create a new announcement with the provided details',
  })
  @ApiBody({ type: CreateAnnouncementDto })
  @SmartResponse({
    success: AnnouncementResponseSchema,
    successStatus: 201,
    successDescription: 'Announcement created successfully',
    errors: [
      { status: 409, description: 'Conflict - Scheduled program already has an announcement' },
    ],
    includeCommonErrors: true,
  })
  async createAnnouncement(@Body() createDto: CreateAnnouncementDto): Promise<AnnouncementResponseSchema> {
    return this.announcementService.createAnnouncement(createDto) as any
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update announcement',
    description: 'Update an existing announcement with new data',
  })
  @ApiBody({ type: UpdateAnnouncementDto })
  @SmartResponse({
    success: AnnouncementResponseSchema,
    successDescription: 'The announcement has been successfully updated.',
    includeCommonErrors: true,
  })
  async updateAnnouncement(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateAnnouncementDto,
  ): Promise<AnnouncementResponseSchema> {
    return this.announcementService.updateAnnouncement(id, updateDto) as any
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete announcement',
    description: 'Soft delete an announcement by ID',
  })
  @SmartResponse({
    success: Object,
    successDescription: 'The announcement has been successfully deleted.',
    includeCommonErrors: true,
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
  @SmartResponse({
    success: AnnouncementResponseSchema,
    successDescription: 'Announcements retrieved successfully',
    includeCommonErrors: true,
  })
  async getAnnouncementsByVisibility(
    @Param('visibility') visibility: AnnouncementVisibility,
  ): Promise<AnnouncementResponseSchema[]> {
    return this.announcementService.findAnnouncementsByVisibility(visibility) as any
  }

  @Get('scheduled-program/:scheduledProgramId')
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({ summary: 'Get announcements by scheduled program ID' })
  @SmartResponse({
    success: AnnouncementResponseSchema,
    successDescription: 'Announcements retrieved successfully',
    includeCommonErrors: true,
  })
  async getAnnouncementsByScheduledProgram(
    @Param('scheduledProgramId', ParseUUIDPipe) scheduledProgramId: string,
  ): Promise<AnnouncementResponseSchema | null> {
    return this.announcementService.findAnnouncementsByScheduledProgram(scheduledProgramId) as any
  }
}

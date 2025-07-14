import { FilterQuery, Paginate } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { AnnouncementVisibility } from '@common/enums'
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
  AnnouncementFilterDto,
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
} from '../dtos'
import { AnnouncementEntity } from '../entities/announcement.entity'
import { AnnouncementService } from '../services/announcement.service'

@ApiTags('Announcements')
@Controller('announcements')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new announcement' })
  @ApiBody({ type: CreateAnnouncementDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Announcement created successfully',
    type: AnnouncementEntity,
  })
  async createAnnouncement(
    @Body() createDto: CreateAnnouncementDto,
  ): Promise<AnnouncementEntity> {
    return await this.announcementService.createAnnouncement(createDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get all announcements with pagination and filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcements retrieved successfully',
    type: [AnnouncementEntity],
  })
  async getAllAnnouncements(
    @FilterQuery() filter: AnnouncementFilterDto,
    @Paginate() pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: AnnouncementEntity[] }> {
    return await this.announcementService.findFilteredAnnouncements(filter, pagination)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get announcement by ID' })
  @ApiParam({ name: 'id', description: 'Announcement ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcement retrieved successfully',
    type: AnnouncementEntity,
  })
  async getAnnouncementById(@Param('id') id: string): Promise<AnnouncementEntity> {
    return await this.announcementService.findOneBy({ id })
  }

  @Get('visibility/:visibility')
  @ApiOperation({ summary: 'Get announcements by visibility' })
  @ApiParam({
    name: 'visibility',
    description: 'Announcement visibility',
    enum: AnnouncementVisibility,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcements retrieved successfully',
    type: [AnnouncementEntity],
  })
  async getAnnouncementsByVisibility(
    @Param('visibility') visibility: AnnouncementVisibility,
  ): Promise<AnnouncementEntity[]> {
    return await this.announcementService.findAnnouncementsByVisibility(visibility)
  }

  @Get('active/all')
  @ApiOperation({ summary: 'Get all active announcements' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Active announcements retrieved successfully',
    type: [AnnouncementEntity],
  })
  async getActiveAnnouncements(): Promise<AnnouncementEntity[]> {
    return await this.announcementService.findActiveAnnouncements()
  }

  @Get('public/active')
  @ApiOperation({ summary: 'Get public active announcements' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Public active announcements retrieved successfully',
    type: [AnnouncementEntity],
  })
  async getPublicActiveAnnouncements(): Promise<AnnouncementEntity[]> {
    return await this.announcementService.findPublicActiveAnnouncements()
  }

  @Get('program/:programId')
  @ApiOperation({ summary: 'Get announcement by scheduled program ID' })
  @ApiParam({ name: 'programId', description: 'Scheduled program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcement retrieved successfully',
    type: AnnouncementEntity,
  })
  async getAnnouncementByScheduledProgram(
    @Param('programId') programId: string,
  ): Promise<AnnouncementEntity | null> {
    return await this.announcementService.findAnnouncementsByScheduledProgram(programId)
  }

  @Get('search/title/:title')
  @ApiOperation({ summary: 'Search announcements by title' })
  @ApiParam({ name: 'title', description: 'Title to search for' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcements found successfully',
    type: [AnnouncementEntity],
  })
  async searchAnnouncementsByTitle(@Param('title') title: string): Promise<AnnouncementEntity[]> {
    return await this.announcementService.findAnnouncementsByTitleSearch(title)
  }

  @Get('search/message/:message')
  @ApiOperation({ summary: 'Search announcements by message content' })
  @ApiParam({ name: 'message', description: 'Message content to search for' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcements found successfully',
    type: [AnnouncementEntity],
  })
  async searchAnnouncementsByMessage(@Param('message') message: string): Promise<AnnouncementEntity[]> {
    return await this.announcementService.findAnnouncementsByMessageSearch(message)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update announcement by ID' })
  @ApiParam({ name: 'id', description: 'Announcement ID' })
  @ApiBody({ type: UpdateAnnouncementDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcement updated successfully',
    type: AnnouncementEntity,
  })
  async updateAnnouncement(
    @Param('id') id: string,
    @Body() updateDto: UpdateAnnouncementDto,
  ): Promise<AnnouncementEntity> {
    return await this.announcementService.updateAnnouncement(id, updateDto)
  }

  @Put(':id/activate')
  @ApiOperation({ summary: 'Activate announcement' })
  @ApiParam({ name: 'id', description: 'Announcement ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcement activated successfully',
    type: AnnouncementEntity,
  })
  async activateAnnouncement(@Param('id') id: string): Promise<AnnouncementEntity> {
    return await this.announcementService.activateAnnouncement(id)
  }

  @Put(':id/deactivate')
  @ApiOperation({ summary: 'Deactivate announcement' })
  @ApiParam({ name: 'id', description: 'Announcement ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcement deactivated successfully',
    type: AnnouncementEntity,
  })
  async deactivateAnnouncement(@Param('id') id: string): Promise<AnnouncementEntity> {
    return await this.announcementService.deactivateAnnouncement(id)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete announcement by ID' })
  @ApiParam({ name: 'id', description: 'Announcement ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Announcement deleted successfully',
  })
  async deleteAnnouncement(@Param('id') id: string): Promise<void> {
    await this.announcementService.softDeleteBy({ id })
  }
} 
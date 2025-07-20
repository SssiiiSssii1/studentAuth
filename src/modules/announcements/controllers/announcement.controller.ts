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
import { AnnouncementVisibility } from '../../../common/enums'
import { CustomCacheInterceptor } from '../../../common/interceptors/cache.interceptor'
import {
  AnnouncementFilterDto,
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
} from '../dtos'
import { AnnouncementEntity } from '../entities/announcement.entity'
import { AnnouncementService } from '../services/announcement.service'

@ApiTags('announcements')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
@Controller('announcements')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) { }

  @Get()
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({
    summary: 'Get all announcements with pagination and filtering',
  })
  @ApiResponse({
    status: 200,
    type: AnnouncementEntity,
    isArray: true,
    description: 'List of announcements',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllAnnouncements(
    @Paginate() pagination: Pagination,
    @Query() filter: AnnouncementFilterDto,
  ) {
    return this.announcementService.findFilteredAnnouncements(
      filter,
      pagination,
    )
  }

  @Get(':id')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({ summary: 'Get announcement by id' })
  @ApiResponse({
    status: 200,
    type: AnnouncementEntity,
    description: 'The found announcement',
  })
  @ApiResponse({ status: 404, description: 'Announcement not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.announcementService.findOneBy({ id })
  }

  @Post()
  @ApiOperation({ summary: 'Create a new announcement' })
  @ApiBody({ type: CreateAnnouncementDto })
  @ApiResponse({
    status: 201,
    description: 'Announcement created successfully',
    type: AnnouncementEntity,
  })
  async createAnnouncement(
    @Body() createDto: CreateAnnouncementDto,
  ): Promise<AnnouncementEntity> {
    return this.announcementService.createAnnouncement(createDto)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update announcement' })
  @ApiResponse({
    status: 200,
    type: AnnouncementEntity,
    description: 'The announcement has been successfully updated.',
  })
  @ApiResponse({ status: 404, description: 'Announcement not found' })
  @ApiBody({ type: UpdateAnnouncementDto })
  async updateAnnouncement(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateAnnouncementDto,
  ) {
    return this.announcementService.updateAnnouncement(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete announcement' })
  @ApiResponse({
    status: 200,
    description: 'The announcement has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Announcement not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const conditions: FindOptionsWhere<AnnouncementEntity> = {
      id,
    } as FindOptionsWhere<AnnouncementEntity>
    return this.announcementService.softDeleteBy(conditions)
  }

  @Get('visibility/:visibility')
  @UseInterceptors(CustomCacheInterceptor)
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
  @UseInterceptors(CustomCacheInterceptor)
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
    return this.announcementService.findAnnouncementsByScheduledProgram(
      scheduledProgramId,
    )
  }
}

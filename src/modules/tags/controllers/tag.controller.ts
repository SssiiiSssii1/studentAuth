import { FilterQuery, Paginate } from '@common/decorators'
import { Pagination } from '@common/dtos'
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
import { CreateTagDto, TagFilterDto, UpdateTagDto } from '../dtos'
import { TagEntity } from '../entities/tag.entity'
import { TagService } from '../services/tag.service'

@ApiTags('Tags')
@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new tag' })
  @ApiBody({ type: CreateTagDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tag created successfully',
    type: TagEntity,
  })
  async createTag(@Body() createDto: CreateTagDto): Promise<TagEntity> {
    return await this.tagService.createTag(createDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get all tags with pagination and filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tags retrieved successfully',
    type: [TagEntity],
  })
  async getAllTags(
    @FilterQuery() filter: TagFilterDto,
    @Paginate() pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: TagEntity[] }> {
    return await this.tagService.findFilteredTags(filter, pagination)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get tag by ID' })
  @ApiParam({ name: 'id', description: 'Tag ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tag retrieved successfully',
    type: TagEntity,
  })
  async getTagById(@Param('id') id: string): Promise<TagEntity> {
    return await this.tagService.findOneBy({ id })
  }

  @Get('search/:name')
  @ApiOperation({ summary: 'Search tags by name' })
  @ApiParam({ name: 'name', description: 'Tag name to search' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tags found successfully',
    type: [TagEntity],
  })
  async searchTagsByName(@Param('name') name: string): Promise<TagEntity[]> {
    return await this.tagService.findTagsByName(name)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update tag by ID' })
  @ApiParam({ name: 'id', description: 'Tag ID' })
  @ApiBody({ type: UpdateTagDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tag updated successfully',
    type: TagEntity,
  })
  async updateTag(
    @Param('id') id: string,
    @Body() updateDto: UpdateTagDto,
  ): Promise<TagEntity> {
    return await this.tagService.updateTag(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete tag by ID' })
  @ApiParam({ name: 'id', description: 'Tag ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tag deleted successfully',
  })
  async deleteTag(@Param('id') id: string): Promise<void> {
    await this.tagService.softDeleteBy({ id })
  }
} 
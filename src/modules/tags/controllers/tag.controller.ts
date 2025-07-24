import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Post,
  Query,
  UseInterceptors,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { CacheTTL } from '../../../common/decorators/cacheKey.decorator'
import { Paginate } from '../../../common/decorators/paginate'
import { SwaggerDocumentationPaginationQuery } from '../../../common/decorators/swagger-paginate-decorator'
import { Pagination } from '../../../common/dtos'
import { CustomCacheInterceptor } from '../../../common/interceptors/cache.interceptor'
import { CreateTagDto, TagFilterDto } from '../dtos'
import { TagEntity } from '../entities/tag.entity'
import { TagService } from '../services/tag.service'

@ApiTags('tags')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) { }

  @Get()
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({ summary: 'Get all tags with pagination and filtering' })
  @ApiResponse({
    status: 200,
    type: TagEntity,
    isArray: true,
    description: 'List of tags',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllTags(@Paginate() pagination: Pagination, @Query() filter: TagFilterDto) {
    return this.tagService.findAllWithPagination(filter.toWhereClause(), [], pagination, {
      id: true,
      name: true,
    })
  }

  // @Get(':id')
  // @UseInterceptors(CustomCacheInterceptor)
  // @CacheTTL(60 * 60 * 1000) // 1 hour
  // @ApiOperation({ summary: 'Get tag by id' })
  // @ApiResponse({
  //   status: 200,
  //   type: TagEntity,
  //   description: 'The found tag',
  // })
  // @ApiResponse({ status: 404, description: 'Tag not found' })
  // async findOne(@Param('id', ParseUUIDPipe) id: string) {
  //   return this.tagService.findOneBy({ id })
  // }

  @Post()
  @ApiOperation({ summary: 'Create a new tag' })
  @ApiBody({ type: CreateTagDto })
  @ApiResponse({
    status: 201,
    description: 'Tag created successfully',
    type: TagEntity,
  })
  async createTag(@Body() createDto: CreateTagDto): Promise<TagEntity> {
    return this.tagService.createTag(createDto)
  }

  // @Put(':id')
  // @ApiOperation({ summary: 'Update tag' })
  // @ApiResponse({
  //   status: 200,
  //   type: TagEntity,
  //   description: 'The tag has been successfully updated.',
  // })
  // @ApiResponse({ status: 404, description: 'Tag not found' })
  // @ApiBody({ type: UpdateTagDto })
  // async updateTag(
  //   @Param('id', ParseUUIDPipe) id: string,
  //   @Body() updateDto: UpdateTagDto,
  // ) {
  //   return this.tagService.updateTag(id, updateDto)
  // }

  // @Delete(':id')
  // @ApiOperation({ summary: 'Delete tag' })
  // @ApiResponse({
  //   status: 200,
  //   description: 'The tag has been successfully deleted.',
  // })
  // @ApiResponse({ status: 404, description: 'Tag not found' })
  // async remove(@Param('id', ParseUUIDPipe) id: string) {
  //   const conditions: FindOptionsWhere<TagEntity> = {
  //     id,
  //   } as FindOptionsWhere<TagEntity>
  //   return this.tagService.softDeleteBy(conditions)
  // }

  // @Get('search/:name')
  // @UseInterceptors(CustomCacheInterceptor)
  // @CacheTTL(15 * 60 * 1000) // 15 minutes
  // @ApiOperation({ summary: 'Search tags by name' })
  // @ApiResponse({
  //   status: 200,
  //   description: 'Tags found successfully',
  //   type: [TagEntity],
  // })
  // async searchTagsByName(@Param('name') name: string): Promise<TagEntity[]> {
  //   return this.tagService.findTagsByName(name)
  // }
}

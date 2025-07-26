import {
  CacheTTL,
  Paginate,
  Roles,
  SwaggerDocumentationPaginationQuery,
} from '@common/decorators'
import { Pagination } from '@common/dtos'
import { Role } from '@common/enums'
import { AccessTokenGuard, RolesGuard } from '@common/guards'
import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { CreateTagDto, TagFilterDto } from '../dtos'
import { TagEntity } from '../entities/tag.entity'
import { TagService } from '../services/tag.service'

@ApiTags('tags')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) { }

  @Get()
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get all tags with pagination and filtering',
    description: 'Retrieve a paginated list of tags with optional filtering',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved paginated tags',
    schema: {
      type: 'object',
      properties: {
        totalCount: { type: 'number', example: 15 },
        pages: { type: 'number', example: 2 },
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/TagEntity' },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllTags(
    @Paginate() pagination: Pagination,
    @Query() filter: TagFilterDto,
  ): Promise<{ totalCount: number; pages: number; items: TagEntity[] }> {
    return this.tagService.findAllWithPagination(filter.toWhereClause(), [], pagination, {
      id: true,
      name: true,
    })
  }

  // @Get(':id')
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
  @ApiOperation({
    summary: 'Create a new tag',
    description: 'Create a new tag with the provided name',
  })
  @ApiBody({ type: CreateTagDto })
  @ApiResponse({
    status: 201,
    description: 'Tag created successfully',
    type: TagEntity,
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
    description: 'Conflict - Tag with this name already exists',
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

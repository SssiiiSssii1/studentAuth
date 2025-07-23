import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseInterceptors,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { CacheTTL } from '../../../common/decorators/cacheKey.decorator'
import { FilterQuery } from '../../../common/decorators/FilterQuery.decorator'
import { Paginate } from '../../../common/decorators/paginate'
import { SwaggerDocumentationPaginationQuery } from '../../../common/decorators/swagger-paginate-decorator'
import { Pagination } from '../../../common/dtos'
import { FileCategory, SupportedFileType } from '../../../common/enums'
import { CustomCacheInterceptor } from '../../../common/interceptors/cache.interceptor'
import {
  AttachFileToEntityDto,
  FileLibraryFilterDto,
  FileLibraryItemDto,
} from '../dtos'
import { FileLibraryService } from '../services/file-library.service'

@ApiTags('file-library')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
@Controller('file-library')
export class FileLibraryController {
  constructor(private readonly fileLibraryService: FileLibraryService) { }

  @Get()
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({
    summary: 'Get all files in library with pagination and filtering',
  })
  @ApiResponse({
    status: 200,
    type: FileLibraryItemDto,
    isArray: true,
    description: 'List of files in library',
  })
  @SwaggerDocumentationPaginationQuery()
  @ApiQuery({
    name: 'category',
    required: false,
    enum: FileCategory,
    description: 'Filter by file category',
  })
  @ApiQuery({
    name: 'fileTypes',
    required: false,
    enum: SupportedFileType,
    isArray: true,
    description: 'Filter by specific file types',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search by filename',
  })
  @ApiQuery({
    name: 'extensions',
    required: false,
    type: [String],
    description: 'Filter by file extensions',
  })
  @ApiQuery({
    name: 'created_at_start',
    required: false,
    type: String,
    format: 'date-time',
    description: 'Filter by creation date (start)',
  })
  @ApiQuery({
    name: 'created_at_end',
    required: false,
    type: String,
    format: 'date-time',
    description: 'Filter by creation date (end)',
  })
  @ApiQuery({
    name: 'updated_at_start',
    required: false,
    type: String,
    format: 'date-time',
    description: 'Filter by update date (start)',
  })
  @ApiQuery({
    name: 'updated_at_end',
    required: false,
    type: String,
    format: 'date-time',
    description: 'Filter by update date (end)',
  })
  async findAllFiles(
    @Paginate({ defaultSortKey: 'uploaded_at', defaultSortDirection: 'DESC' })
    pagination: Pagination,
    @FilterQuery(FileLibraryFilterDto) filter: FileLibraryFilterDto,
  ) {
    return this.fileLibraryService.getLibraryFiles(filter, pagination)
  }

  @Get(':id')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({ summary: 'Get file details by ID' })
  @ApiResponse({
    status: 200,
    type: FileLibraryItemDto,
    description: 'File details',
  })
  @ApiResponse({ status: 404, description: 'File not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FileLibraryItemDto> {
    return this.fileLibraryService.getFileById(id)
  }

  @Post('attach')
  @ApiOperation({ summary: 'Attach file to entity' })
  @ApiBody({ type: AttachFileToEntityDto })
  @ApiResponse({
    status: 200,
    description: 'File attached to entity successfully',
  })
  async attachFileToEntity(
    @Body() attachDto: AttachFileToEntityDto,
  ): Promise<{ success: boolean; message: string }> {
    return this.fileLibraryService.attachFileToEntity(attachDto)
  }
}

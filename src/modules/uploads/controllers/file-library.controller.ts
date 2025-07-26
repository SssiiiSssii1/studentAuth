import {
  CacheTTL,
  FilterQuery,
  Paginate,
  Roles,
  SwaggerDocumentationPaginationQuery,
} from '@common/decorators'
import { Pagination } from '@common/dtos'
import { FileCategory, Role, SupportedFileType } from '@common/enums'
import { AccessTokenGuard, RolesGuard } from '@common/guards'
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { AttachFileToEntityDto, FileLibraryFilterDto, FileLibraryItemDto } from '../dtos'
import { FileLibraryService } from '../services/file-library.service'

@ApiTags('file-library')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('file-library')
export class FileLibraryController {
  constructor(private readonly fileLibraryService: FileLibraryService) { }

  @Get()
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({
    summary: 'Get all files in library with pagination and filtering',
    description:
      'Retrieve a paginated list of files in the library with comprehensive filtering options',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved paginated file library',
    schema: {
      type: 'object',
      properties: {
        totalCount: { type: 'number', example: 50 },
        pages: { type: 'number', example: 5 },
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/FileLibraryItemDto' },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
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
  ): Promise<{ totalCount: number; pages: number; items: FileLibraryItemDto[] }> {
    return this.fileLibraryService.getLibraryFiles(filter, pagination)
  }

  @Get(':id')
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get file details by ID',
    description: 'Retrieve detailed information about a specific file in the library',
  })
  @ApiResponse({
    status: 200,
    type: FileLibraryItemDto,
    description: 'File details',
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
    description: 'File not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<FileLibraryItemDto> {
    return this.fileLibraryService.getFileById(id)
  }

  @Post('attach')
  @ApiOperation({
    summary: 'Attach file to entity',
    description: 'Attach an existing file from the library to a specific entity',
  })
  @ApiBody({ type: AttachFileToEntityDto })
  @ApiResponse({
    status: 200,
    description: 'File attached to entity successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'File attached successfully' },
      },
    },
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
    status: 404,
    description: 'File or entity not found',
  })
  async attachFileToEntity(
    @Body() attachDto: AttachFileToEntityDto,
  ): Promise<{ success: boolean; message: string }> {
    return this.fileLibraryService.attachFileToEntity(attachDto)
  }
}

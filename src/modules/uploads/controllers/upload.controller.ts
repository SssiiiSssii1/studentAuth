import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  UseInterceptors,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { CacheTTL } from '../../../common/decorators/cacheKey.decorator'
import { UploadEntityType, UploadField } from '../../../common/enums'
import { CustomCacheInterceptor } from '../../../common/interceptors/cache.interceptor'
import { ProgramRepository } from '../../programs/repositories/program.repository'
import {
  ConfirmUploadDto,
  FileDuplicateException,
  PresignedUrlResponseDto,
  UploadStatusResponseDto,
} from '../dtos'
import { UnifiedUploadService } from '../services'

@ApiTags('uploads')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
@Controller('uploads')
export class UploadController {
  constructor(
    private readonly unifiedUploadService: UnifiedUploadService,
    private readonly programRepository: ProgramRepository,
  ) { }

  @Post('generate-presigned-url')
  @ApiOperation({ summary: 'Generate presigned URL for file upload' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['fileName', 'fileType', 'entityType', 'entityId'],
      properties: {
        fileName: {
          type: 'string',
          description: 'Original file name',
          example: 'course-image.jpg',
        },
        fileType: {
          type: 'string',
          description: 'MIME type of the file',
          example: 'image/jpeg',
        },
        entityType: {
          type: 'string',
          enum: ['program', 'session', 'session_material'],
          description: 'Type of entity this file belongs to',
          example: 'program',
        },
        entityId: {
          type: 'string',
          format: 'uuid',
          description:
            'ID of the entity this file belongs to. For session and session_material types, provide session ID',
          example: '123e4567-e89b-12d3-a456-426614174000',
        },
        field: {
          type: 'string',
          enum: [
            'course_card_photo',
            'course_details_gif',
            'session_thumbnail',
            'session_materials',
          ],
          description:
            'Specific field for uploads. course_card_photo/course_details_gif for program, session_thumbnail for session, session_materials for session_material',
          example: 'course_card_photo',
        },
        fileHash: {
          type: 'string',
          description: 'SHA-256 hash of the file content to check for duplicates before upload',
          example: 'sha256:a1b2c3d4e5f6...',
          maxLength: 100,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Presigned URL generated successfully',
    type: PresignedUrlResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'This exact file already exists in the system',
    type: FileDuplicateException,
  })
  async generatePresignedUrl(
    @Body('fileName') fileName: string,
    @Body('fileType') fileType: string,
    @Body('entityType') entityType: UploadEntityType,
    @Body('entityId') entityId: string,
    @Body('field') field?: UploadField,
    @Body('fileHash') fileHash?: string,
  ): Promise<PresignedUrlResponseDto> {
    return this.unifiedUploadService.generatePresignedUrl({
      fileName,
      fileType,
      entityType,
      entityId,
      field,
      fileHash,
    })
  }

  @Post('confirm-upload')
  @ApiOperation({ summary: 'Confirm file upload completion' })
  @ApiBody({ type: ConfirmUploadDto })
  @ApiResponse({
    status: 200,
    description: 'Upload confirmed successfully',
  })
  async confirmUpload(@Body() confirmDto: ConfirmUploadDto): Promise<void> {
    return this.unifiedUploadService.confirmUpload(confirmDto)
  }

  @Get('status/:uploadId')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(5 * 60 * 1000) // 5 minutes
  @ApiOperation({ summary: 'Get upload status by upload ID' })
  @ApiResponse({
    status: 200,
    description: 'Upload status retrieved successfully',
    type: UploadStatusResponseDto,
  })
  async getUploadStatus(
    @Param('uploadId', ParseUUIDPipe) uploadId: string,
  ): Promise<UploadStatusResponseDto> {
    return this.unifiedUploadService.getUploadStatus(uploadId)
  }

  @Get('test/program/:programId')
  @ApiOperation({ summary: 'Test endpoint - Get program details to verify file updates' })
  @ApiResponse({
    status: 200,
    description: 'Program details retrieved successfully',
  })
  async getTestProgram(@Param('programId', ParseUUIDPipe) programId: string) {
    const program = await this.programRepository.findOneBy({ id: programId })

    if (!program) {
      throw new NotFoundException('Program not found')
    }

    return program
  }

  @Delete(':uploadId')
  @ApiOperation({ summary: 'Delete an uploaded file' })
  @ApiResponse({
    status: 200,
    description: 'File deleted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'File deleted successfully' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'File not found',
  })
  async deleteFile(
    @Param('uploadId', ParseUUIDPipe) uploadId: string,
  ): Promise<{ success: boolean; message: string }> {
    return this.unifiedUploadService.deleteFile(uploadId)
  }

  @Post('check-bulk-duplicates')
  @ApiOperation({ summary: 'Check multiple file hashes for duplicates' })
  @ApiResponse({
    status: 200,
    description: 'Bulk duplicate check completed successfully',
  })
  async checkBulkDuplicates(@Body() dto: any) {
    return this.unifiedUploadService.checkBulkDuplicates(dto.fileHashes)
  }

  @Get('cross-entity-duplicates')
  @ApiOperation({ summary: 'Find files that are duplicated across entities' })
  @ApiResponse({
    status: 200,
    description: 'Cross-entity duplicates found successfully',
  })
  async findCrossEntityDuplicates() {
    return this.unifiedUploadService.findCrossEntityDuplicates()
  }

  @Post('cleanup-orphaned-duplicates')
  @ApiOperation({ summary: 'Clean up orphaned duplicate files' })
  @ApiResponse({
    status: 200,
    description: 'Orphaned duplicates cleaned up successfully',
  })
  async cleanupOrphanedDuplicates() {
    return this.unifiedUploadService.cleanupOrphanedDuplicates()
  }

  @Get('duplicate-statistics')
  @ApiOperation({ summary: 'Get duplicate file statistics' })
  @ApiResponse({
    status: 200,
    description: 'Duplicate statistics retrieved successfully',
  })
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(300)
  async getDuplicateStatistics() {
    return this.unifiedUploadService.getDuplicateStatistics()
  }

  @Post('check-file-similarity')
  @ApiOperation({ summary: 'Check similarity between two files' })
  @ApiResponse({
    status: 200,
    description: 'File similarity check completed successfully',
  })
  async checkFileSimilarity(@Body() dto: any) {
    return this.unifiedUploadService.validateFilesSimilarity(dto.file1Hash, dto.file2Hash)
  }

  @Post('prevent-duplicate-check')
  @ApiOperation({ summary: 'Check if upload should be prevented due to duplicates' })
  @ApiResponse({
    status: 200,
    description: 'Duplicate prevention check completed successfully',
  })
  async preventDuplicateCheck(@Body() dto: any) {
    return this.unifiedUploadService.preventDuplicateUpload(
      dto.fileHash,
      dto.entityType,
      dto.entityId,
      dto.field,
    )
  }
}

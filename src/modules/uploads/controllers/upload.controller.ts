import { Roles } from '@common/decorators'
import { Role, UploadEntityType, UploadField } from '@common/enums'
import { AccessTokenGuard, RolesGuard } from '@common/guards'
import {
  Body,
  Controller,
  Delete,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { ConfirmUploadDto, FileDuplicateException, PresignedUrlResponseDto } from '../dtos'
import { UnifiedUploadService } from '../services'

@ApiTags('uploads')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('uploads')
export class UploadController {
  constructor(private readonly unifiedUploadService: UnifiedUploadService) { }

  @Post('generate-presigned-url')
  @ApiOperation({
    summary: 'Generate presigned URL for file upload',
    description: 'Generate a pre-signed URL for uploading files to S3 with duplicate detection',
  })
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
    description: 'Bad Request - Invalid input data, validation errors, or file already exists',
    type: FileDuplicateException,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @ApiResponse({
    status: 404,
    description: 'Entity not found',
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
  @ApiOperation({
    summary: 'Confirm file upload completion',
    description: 'Confirm that a file has been successfully uploaded to S3 and update the database',
  })
  @ApiBody({ type: ConfirmUploadDto })
  @ApiResponse({
    status: 200,
    description: 'Upload confirmed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Upload confirmed successfully' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid upload ID or confirmation data',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @ApiResponse({
    status: 404,
    description: 'Upload record not found',
  })
  async confirmUpload(@Body() confirmDto: ConfirmUploadDto): Promise<void> {
    return this.unifiedUploadService.confirmUpload(confirmDto)
  }

  @Delete('delete/:uploadId')
  @ApiParam({
    name: 'uploadId',
    type: 'string',
    format: 'uuid',
    description: 'ID of the upload to delete',
  })
  @ApiOperation({
    summary: 'Delete file by upload ID',
    description: 'Delete a file from both S3 storage and database records',
  })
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
  async deleteFile(
    @Param('uploadId', ParseUUIDPipe) uploadId: string,
  ): Promise<{ success: boolean; message: string }> {
    return this.unifiedUploadService.deleteFile(uploadId)
  }
}

import { Roles } from '@common/decorators'
import {
  AnnouncementVisibility,
  FileCategory,
  ProgramLevel,
  ProgramStatus,
  Role,
  ScheduledProgramStatus,
  ScheduledSessionStatus,
  SessionMaterialType,
  SupportedFileType,
  UploadEntityType,
  UploadField,
} from '@common/enums'
import { RolesGuard } from '@common/guards'
import { ApiArrayResponse, SmartResponse } from '@common/smart-docs'
import { Controller, Get, UseGuards } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { AllEnumsResponseDto } from './dtos'

@ApiTags('enums')
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
@Controller('enums')
export class EnumsController {
  @Get('program-levels')
  @ApiOperation({
    summary: 'Get all program levels',
    description: 'Retrieve all available program difficulty levels',
  })
  @ApiArrayResponse('string', 'Program levels retrieved successfully')
  getProgramLevels(): string[] {
    return Object.values(ProgramLevel)
  }

  @Get('program-statuses')
  @ApiOperation({
    summary: 'Get all program statuses',
    description: 'Retrieve all available program status options',
  })
  @ApiArrayResponse('string', 'Program statuses retrieved successfully')
  getProgramStatuses(): string[] {
    return Object.values(ProgramStatus)
  }

  @Get('scheduled-program-statuses')
  @ApiOperation({
    summary: 'Get all scheduled program statuses',
    description: 'Retrieve all available scheduled program status options',
  })
  @ApiArrayResponse('string', 'Scheduled program statuses retrieved successfully')
  getScheduledProgramStatuses(): string[] {
    return Object.values(ScheduledProgramStatus)
  }

  @Get('scheduled-session-statuses')
  @ApiOperation({
    summary: 'Get all scheduled session statuses',
    description: 'Retrieve all available scheduled session status options',
  })
  @ApiArrayResponse('string', 'Scheduled session statuses retrieved successfully')
  getScheduledSessionStatuses(): string[] {
    return Object.values(ScheduledSessionStatus)
  }

  @Get('session-material-types')
  @ApiOperation({
    summary: 'Get all session material types',
    description: 'Retrieve all available session material type options',
  })
  @ApiArrayResponse('string', 'Session material types retrieved successfully')
  getSessionMaterialTypes(): string[] {
    return Object.values(SessionMaterialType)
  }

  @Get('upload-entity-types')
  @ApiOperation({
    summary: 'Get all upload entity types',
    description: 'Retrieve all available upload entity type options',
  })
  @ApiArrayResponse('string', 'Upload entity types retrieved successfully')
  getUploadEntityTypes(): string[] {
    return Object.values(UploadEntityType)
  }

  @Get('upload-fields')
  @ApiOperation({
    summary: 'Get all upload fields',
    description: 'Retrieve all available upload field options',
  })
  @ApiArrayResponse('string', 'Upload fields retrieved successfully')
  getUploadFields(): string[] {
    return Object.values(UploadField)
  }

  @Get('file-categories')
  @ApiOperation({
    summary: 'Get all file categories',
    description: 'Retrieve all available file category options',
  })
  @ApiArrayResponse('string', 'File categories retrieved successfully')
  getFileCategories(): string[] {
    return Object.values(FileCategory)
  }

  @Get('supported-file-types')
  @ApiOperation({
    summary: 'Get all supported file types',
    description: 'Retrieve all supported file type extensions',
  })
  @ApiArrayResponse('string', 'Supported file types retrieved successfully')
  getSupportedFileTypes(): string[] {
    return Object.values(SupportedFileType)
  }

  @Get('announcement-visibility')
  @ApiOperation({
    summary: 'Get all announcement visibility options',
    description: 'Retrieve all available announcement visibility settings',
  })
  @ApiArrayResponse('string', 'Announcement visibility options retrieved successfully')
  getAnnouncementVisibility(): string[] {
    return Object.values(AnnouncementVisibility)
  }

  @Get('all')
  @ApiOperation({
    summary: 'Get all enums in one response',
    description: 'Retrieve all available enum values in a single response for efficiency',
  })
  @SmartResponse({
    success: AllEnumsResponseDto,
    successDescription: 'All enums retrieved successfully',
    includeCommonErrors: false,
  })
  getAllEnums(): AllEnumsResponseDto {
    return {
      programLevels: this.getProgramLevels(),
      programStatuses: this.getProgramStatuses(),
      scheduledProgramStatuses: this.getScheduledProgramStatuses(),
      scheduledSessionStatuses: this.getScheduledSessionStatuses(),
      sessionMaterialTypes: this.getSessionMaterialTypes(),
      uploadEntityTypes: this.getUploadEntityTypes(),
      uploadFields: this.getUploadFields(),
      fileCategories: this.getFileCategories(),
      supportedFileTypes: this.getSupportedFileTypes(),
      announcementVisibility: this.getAnnouncementVisibility(),
    }
  }
}

import { Controller, Get } from '@nestjs/common'
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import {
  AnnouncementVisibility,
  FileCategory,
  ProgramLevel,
  ProgramStatus,
  ScheduledProgramStatus,
  ScheduledSessionStatus,
  SessionMaterialType,
  SupportedFileType,
  UploadEntityType,
  UploadField,
} from '../../common/enums'

@ApiTags('enums')
@Controller('enums')
export class EnumsController {
  @Get('program-levels')
  @ApiOperation({ summary: 'Get all program levels' })
  @ApiResponse({
    status: 200,
    description: 'Program levels retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string' },
          label: { type: 'string' },
        },
      },
    },
  })
  getProgramLevels() {
    return Object.values(ProgramLevel).map(level => ({
      value: level,
      label: level.charAt(0).toUpperCase() + level.slice(1),
    }))
  }

  @Get('program-statuses')
  @ApiOperation({ summary: 'Get all program statuses' })
  @ApiResponse({
    status: 200,
    description: 'Program statuses retrieved successfully',
  })
  getProgramStatuses() {
    return Object.values(ProgramStatus).map(status => ({
      value: status,
      label: status.charAt(0).toUpperCase() + status.slice(1),
    }))
  }

  @Get('scheduled-program-statuses')
  @ApiOperation({ summary: 'Get all scheduled program statuses' })
  @ApiResponse({
    status: 200,
    description: 'Scheduled program statuses retrieved successfully',
  })
  getScheduledProgramStatuses() {
    return Object.values(ScheduledProgramStatus).map(status => ({
      value: status,
      label: status.charAt(0).toUpperCase() + status.slice(1),
    }))
  }

  @Get('scheduled-session-statuses')
  @ApiOperation({ summary: 'Get all scheduled session statuses' })
  @ApiResponse({
    status: 200,
    description: 'Scheduled session statuses retrieved successfully',
  })
  getScheduledSessionStatuses() {
    return Object.values(ScheduledSessionStatus).map(status => ({
      value: status,
      label: status.charAt(0).toUpperCase() + status.slice(1),
    }))
  }

  @Get('session-material-types')
  @ApiOperation({ summary: 'Get all session material types' })
  @ApiResponse({
    status: 200,
    description: 'Session material types retrieved successfully',
  })
  getSessionMaterialTypes() {
    return Object.values(SessionMaterialType).map(type => ({
      value: type,
      label: type.charAt(0).toUpperCase() + type.slice(1),
    }))
  }

  @Get('upload-entity-types')
  @ApiOperation({ summary: 'Get all upload entity types' })
  @ApiResponse({
    status: 200,
    description: 'Upload entity types retrieved successfully',
  })
  getUploadEntityTypes() {
    return Object.values(UploadEntityType).map(type => ({
      value: type,
      label: type.replace('_', ' ').charAt(0).toUpperCase() + type.replace('_', ' ').slice(1),
    }))
  }

  @Get('upload-fields')
  @ApiOperation({ summary: 'Get all upload fields' })
  @ApiResponse({
    status: 200,
    description: 'Upload fields retrieved successfully',
  })
  getUploadFields() {
    return Object.values(UploadField).map(field => ({
      value: field,
      label: field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    }))
  }

  @Get('file-categories')
  @ApiOperation({ summary: 'Get all file categories' })
  @ApiResponse({
    status: 200,
    description: 'File categories retrieved successfully',
  })
  getFileCategories() {
    return Object.values(FileCategory).map(category => ({
      value: category,
      label:
        category.replace('_', ' ').charAt(0).toUpperCase() + category.replace('_', ' ').slice(1),
    }))
  }

  @Get('supported-file-types')
  @ApiOperation({ summary: 'Get all supported file types' })
  @ApiResponse({
    status: 200,
    description: 'Supported file types retrieved successfully',
  })
  getSupportedFileTypes() {
    return Object.values(SupportedFileType).map(type => ({
      value: type,
      label: type,
    }))
  }

  @Get('announcement-visibility')
  @ApiOperation({ summary: 'Get all announcement visibility options' })
  @ApiResponse({
    status: 200,
    description: 'Announcement visibility options retrieved successfully',
  })
  getAnnouncementVisibility() {
    return Object.values(AnnouncementVisibility).map(visibility => ({
      value: visibility,
      label: visibility.charAt(0).toUpperCase() + visibility.slice(1),
    }))
  }

  @Get('all')
  @ApiOperation({ summary: 'Get all enums in one response' })
  @ApiResponse({
    status: 200,
    description: 'All enums retrieved successfully',
  })
  getAllEnums() {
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

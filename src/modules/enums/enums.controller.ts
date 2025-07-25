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
import { AccessTokenGuard, RolesGuard } from '@common/guards'
import { Controller, Get, UseGuards } from '@nestjs/common'
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'

@ApiTags('enums')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('enums')
export class EnumsController {
  @Get('program-levels')
  @ApiOperation({
    summary: 'Get all program levels',
    description: 'Retrieve all available program difficulty levels',
  })
  @ApiResponse({
    status: 200,
    description: 'Program levels retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'beginner' },
          label: { type: 'string', example: 'Beginner' },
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
  @ApiOperation({
    summary: 'Get all program statuses',
    description: 'Retrieve all available program status options',
  })
  @ApiResponse({
    status: 200,
    description: 'Program statuses retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'draft' },
          label: { type: 'string', example: 'Draft' },
        },
      },
    },
  })
  getProgramStatuses() {
    return Object.values(ProgramStatus).map(status => ({
      value: status,
      label: status.charAt(0).toUpperCase() + status.slice(1),
    }))
  }

  @Get('scheduled-program-statuses')
  @ApiOperation({
    summary: 'Get all scheduled program statuses',
    description: 'Retrieve all available scheduled program status options',
  })
  @ApiResponse({
    status: 200,
    description: 'Scheduled program statuses retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'active' },
          label: { type: 'string', example: 'Active' },
        },
      },
    },
  })
  getScheduledProgramStatuses() {
    return Object.values(ScheduledProgramStatus).map(status => ({
      value: status,
      label: status.charAt(0).toUpperCase() + status.slice(1),
    }))
  }

  @Get('scheduled-session-statuses')
  @ApiOperation({
    summary: 'Get all scheduled session statuses',
    description: 'Retrieve all available scheduled session status options',
  })
  @ApiResponse({
    status: 200,
    description: 'Scheduled session statuses retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'scheduled' },
          label: { type: 'string', example: 'Scheduled' },
        },
      },
    },
  })
  getScheduledSessionStatuses() {
    return Object.values(ScheduledSessionStatus).map(status => ({
      value: status,
      label: status.charAt(0).toUpperCase() + status.slice(1),
    }))
  }

  @Get('session-material-types')
  @ApiOperation({
    summary: 'Get all session material types',
    description: 'Retrieve all available session material type options',
  })
  @ApiResponse({
    status: 200,
    description: 'Session material types retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'document' },
          label: { type: 'string', example: 'Document' },
        },
      },
    },
  })
  getSessionMaterialTypes() {
    return Object.values(SessionMaterialType).map(type => ({
      value: type,
      label: type.charAt(0).toUpperCase() + type.slice(1),
    }))
  }

  @Get('upload-entity-types')
  @ApiOperation({
    summary: 'Get all upload entity types',
    description: 'Retrieve all available upload entity type options',
  })
  @ApiResponse({
    status: 200,
    description: 'Upload entity types retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'program' },
          label: { type: 'string', example: 'Program' },
        },
      },
    },
  })
  getUploadEntityTypes() {
    return Object.values(UploadEntityType).map(type => ({
      value: type,
      label: type.replace('_', ' ').charAt(0).toUpperCase() + type.replace('_', ' ').slice(1),
    }))
  }

  @Get('upload-fields')
  @ApiOperation({
    summary: 'Get all upload fields',
    description: 'Retrieve all available upload field options',
  })
  @ApiResponse({
    status: 200,
    description: 'Upload fields retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'course_card_photo' },
          label: { type: 'string', example: 'Course Card Photo' },
        },
      },
    },
  })
  getUploadFields() {
    return Object.values(UploadField).map(field => ({
      value: field,
      label: field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    }))
  }

  @Get('file-categories')
  @ApiOperation({
    summary: 'Get all file categories',
    description: 'Retrieve all available file category options',
  })
  @ApiResponse({
    status: 200,
    description: 'File categories retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'images' },
          label: { type: 'string', example: 'Images' },
        },
      },
    },
  })
  getFileCategories() {
    return Object.values(FileCategory).map(category => ({
      value: category,
      label:
        category.replace('_', ' ').charAt(0).toUpperCase() + category.replace('_', ' ').slice(1),
    }))
  }

  @Get('supported-file-types')
  @ApiOperation({
    summary: 'Get all supported file types',
    description: 'Retrieve all supported file type extensions',
  })
  @ApiResponse({
    status: 200,
    description: 'Supported file types retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'pdf' },
          label: { type: 'string', example: 'pdf' },
        },
      },
    },
  })
  getSupportedFileTypes() {
    return Object.values(SupportedFileType).map(type => ({
      value: type,
      label: type,
    }))
  }

  @Get('announcement-visibility')
  @ApiOperation({
    summary: 'Get all announcement visibility options',
    description: 'Retrieve all available announcement visibility settings',
  })
  @ApiResponse({
    status: 200,
    description: 'Announcement visibility options retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          value: { type: 'string', example: 'public' },
          label: { type: 'string', example: 'Public' },
        },
      },
    },
  })
  getAnnouncementVisibility() {
    return Object.values(AnnouncementVisibility).map(visibility => ({
      value: visibility,
      label: visibility.charAt(0).toUpperCase() + visibility.slice(1),
    }))
  }

  @Get('all')
  @ApiOperation({
    summary: 'Get all enums in one response',
    description: 'Retrieve all available enum values in a single response for efficiency',
  })
  @ApiResponse({
    status: 200,
    description: 'All enums retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        programLevels: { type: 'array' },
        programStatuses: { type: 'array' },
        scheduledProgramStatuses: { type: 'array' },
        scheduledSessionStatuses: { type: 'array' },
        sessionMaterialTypes: { type: 'array' },
        uploadEntityTypes: { type: 'array' },
        uploadFields: { type: 'array' },
        fileCategories: { type: 'array' },
        supportedFileTypes: { type: 'array' },
        announcementVisibility: { type: 'array' },
      },
    },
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

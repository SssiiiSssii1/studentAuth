import { FilterQuery, Paginate } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { StorageService } from '@common/services/storage/storage.service'
import { StorageLocationsEnum } from '@common/services/storage/storage.constants'
import { FileInterceptor } from '@common/interceptors/file.interceptor'
import { UploadedImage } from '@common/decorators/UploadFile.decorator'
import { ApiFile } from '@common/decorators/api-file.decorator'
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Patch,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common'
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiConsumes,
} from '@nestjs/swagger'
import {
  CreateProgramDto,
  ProgramFilterDto,
  UpdateProgramDto,
  UpdateProgramDetailsDto,
  CreateProgramSessionsDto,
  CreateProgramSessionMaterialsDto,
  FinalizeProgramDto
} from '../dtos'
import { ProgramEntity } from '../entities/program.entity'
import { ProgramService } from '../services/program.service'

@ApiTags('Programs')
@Controller('programs')
export class ProgramController {
  constructor(
    private readonly programService: ProgramService,
    private readonly storageService: StorageService,
  ) { }

  @Post()
  @ApiOperation({ summary: 'Create a new program (Step 1: Basic Information)' })
  @ApiBody({ type: CreateProgramDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Program created successfully',
    type: ProgramEntity,
  })
  async createProgram(
    @Body() createDto: CreateProgramDto,
  ): Promise<ProgramEntity> {
    return await this.programService.createProgram(createDto)
  }

  @Patch(':id/details')
  @ApiOperation({ summary: 'Update program details (Step 2: Course Details)' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({ type: UpdateProgramDetailsDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Program details updated successfully',
    type: ProgramEntity,
  })
  async updateProgramDetails(
    @Param('id') id: string,
    @Body() updateDto: UpdateProgramDetailsDto,
  ): Promise<ProgramEntity> {
    return await this.programService.updateProgramDetails(id, updateDto)
  }

  @Post(':id/upload-course-card')
  @ApiOperation({ summary: 'Upload course card photo' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiConsumes('multipart/form-data')
  @ApiFile('file', true)
  @UseInterceptors(FileInterceptor('file'))
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Course card photo uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        fileUrl: { type: 'string' },
        filePath: { type: 'string' },
      },
    },
  })
  async uploadCourseCard(
    @Param('id') id: string,
    @UploadedImage() file: Express.Multer.File,
  ) {
    const uploadResult = await this.storageService.uploadFile(file, {
      entityType: 'program',
      entityId: id,
      fileType: 'course_card',
      location: StorageLocationsEnum.DEFAULT_CONTAINER,
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
      maxSize: 5 * 1024 * 1024, // 5MB
    })

    if (!uploadResult.success) {
      throw new Error(uploadResult.error || 'Upload failed')
    }

    // Update the program with the file path
    await this.programService.updateProgram(id, {
      course_card_photo: uploadResult.filePath
    })

    return {
      message: 'Course card photo uploaded successfully',
      fileUrl: uploadResult.fileUrl,
      filePath: uploadResult.filePath,
    }
  }

  @Post(':id/upload-course-gif')
  @ApiOperation({ summary: 'Upload course details GIF' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiConsumes('multipart/form-data')
  @ApiFile('file', true)
  @UseInterceptors(FileInterceptor('file'))
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Course details GIF uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        fileUrl: { type: 'string' },
        filePath: { type: 'string' },
      },
    },
  })
  async uploadCourseGif(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const uploadResult = await this.storageService.uploadFile(file, {
      entityType: 'program',
      entityId: id,
      fileType: 'course_gif',
      location: StorageLocationsEnum.DEFAULT_CONTAINER,
      allowedTypes: ['image/gif'],
      maxSize: 10 * 1024 * 1024, // 10MB
    })

    if (!uploadResult.success) {
      throw new Error(uploadResult.error || 'Upload failed')
    }

    // Update the program with the file path
    await this.programService.updateProgram(id, {
      course_details_gif: uploadResult.filePath
    })

    return {
      message: 'Course details GIF uploaded successfully',
      fileUrl: uploadResult.fileUrl,
      filePath: uploadResult.filePath,
    }
  }

  @Post(':id/upload-preview-video')
  @ApiOperation({ summary: 'Upload preview video' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiConsumes('multipart/form-data')
  @ApiFile('file', true)
  @UseInterceptors(FileInterceptor('file'))
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Preview video uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        fileUrl: { type: 'string' },
        filePath: { type: 'string' },
      },
    },
  })
  async uploadPreviewVideo(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const uploadResult = await this.storageService.uploadFile(file, {
      entityType: 'program',
      entityId: id,
      fileType: 'preview_video',
      location: StorageLocationsEnum.DEFAULT_CONTAINER,
      allowedTypes: ['video/mp4', 'video/webm', 'video/ogg'],
      maxSize: 50 * 1024 * 1024, // 50MB
    })

    if (!uploadResult.success) {
      throw new Error(uploadResult.error || 'Upload failed')
    }

    // Update the program with the file path
    await this.programService.updateProgram(id, {
      preview_video: uploadResult.filePath
    })

    return {
      message: 'Preview video uploaded successfully',
      fileUrl: uploadResult.fileUrl,
      filePath: uploadResult.filePath,
    }
  }

  @Patch(':id/sessions')
  @ApiOperation({ summary: 'Create/update program sessions (Step 3: Sessions)' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({ type: CreateProgramSessionsDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Program sessions created/updated successfully',
    type: ProgramEntity,
  })
  async createProgramSessions(
    @Param('id') id: string,
    @Body() createDto: CreateProgramSessionsDto,
  ): Promise<ProgramEntity> {
    return await this.programService.createProgramSessions(id, createDto)
  }

  @Patch(':id/materials')
  @ApiOperation({ summary: 'Create/update session materials (Step 4: Session Materials)' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({ type: CreateProgramSessionMaterialsDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session materials created/updated successfully',
    type: ProgramEntity,
  })
  async createProgramSessionMaterials(
    @Param('id') id: string,
    @Body() createDto: CreateProgramSessionMaterialsDto,
  ): Promise<ProgramEntity> {
    return await this.programService.createProgramSessionMaterials(id, createDto)
  }

  @Post(':id/finalize')
  @ApiOperation({ summary: 'Finalize program (Complete multi-step creation)' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({ type: FinalizeProgramDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Program finalized successfully',
    type: ProgramEntity,
  })
  async finalizeProgram(
    @Param('id') id: string,
    @Body() finalizeDto: FinalizeProgramDto,
  ): Promise<ProgramEntity> {
    return await this.programService.finalizeProgram(id, finalizeDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get programs with filtering and pagination' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Programs retrieved successfully',
    type: [ProgramEntity],
  })
  async getPrograms(
    @FilterQuery(ProgramFilterDto) filter: ProgramFilterDto,
    @Paginate() pagination: Pagination,
  ) {
    return await this.programService.findFilteredPrograms(filter, pagination)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get program by ID' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Program retrieved successfully',
    type: ProgramEntity,
  })
  async getProgramById(@Param('id') id: string): Promise<ProgramEntity> {
    return await this.programService.findOneBy({ id })
  }

  @Get(':id/with-sessions')
  @ApiOperation({ summary: 'Get program with its sessions' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Program with sessions retrieved successfully',
    type: ProgramEntity,
  })
  async getProgramWithSessions(
    @Param('id') id: string,
  ): Promise<ProgramEntity> {
    return await this.programService.findProgramWithSessions(id)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update program by ID (for finalized programs)' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({ type: UpdateProgramDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Program updated successfully',
    type: ProgramEntity,
  })
  async updateProgram(
    @Param('id') id: string,
    @Body() updateDto: UpdateProgramDto,
  ): Promise<ProgramEntity> {
    return await this.programService.updateProgram(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete program by ID' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Program deleted successfully',
  })
  async deleteProgram(@Param('id') id: string) {
    return await this.programService.softDeleteBy({ id })
  }

  @Get('level/:level')
  @ApiOperation({ summary: 'Get programs by level' })
  @ApiParam({
    name: 'level',
    description: 'Program level (beginner, intermediate, advanced)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Programs retrieved successfully',
    type: [ProgramEntity],
  })
  async getProgramsByLevel(
    @Param('level') level: string,
  ): Promise<ProgramEntity[]> {
    return await this.programService.findProgramsByLevel(level as any)
  }
}

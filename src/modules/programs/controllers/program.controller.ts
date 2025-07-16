import { FilterQuery, Paginate } from '@common/decorators'
import { Pagination } from '@common/dtos'
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common'
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import {
  ConfirmFileUploadDto,
  ConfirmVideoStreamingDto,
  CreateProgramDto,
  CreateProgramSessionMaterialsDto,
  CreateProgramSessionsDto,
  FinalizeProgramDto,
  GeneratePresignedUrlDto,
  InitiateVideoStreamingDto,
  PresignedUrlResponse,
  ProgramFilterDto,
  StreamingInitiationResponse,
  UpdateProgramDetailsDto,
  UpdateProgramDto,
} from '../dtos'
import { ProgramEntity } from '../entities/program.entity'
import { ProgramService } from '../services/program.service'

@ApiTags('Programs')
@Controller('programs')
export class ProgramController {
  constructor(private readonly programService: ProgramService) { }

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

  // Presigned Upload Endpoints

  @Post(':id/generate-upload-url')
  @ApiOperation({ summary: 'Generate presigned URL for file upload' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({ type: GeneratePresignedUrlDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Presigned URL generated successfully',
    type: PresignedUrlResponse,
  })
  async generatePresignedUrl(
    @Param('id') id: string,
    @Body() generateDto: GeneratePresignedUrlDto,
  ): Promise<PresignedUrlResponse> {
    return await this.programService.generatePresignedUrl(id, generateDto)
  }

  @Post(':id/confirm-upload')
  @ApiOperation({ summary: 'Confirm file upload and associate with program' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({ type: ConfirmFileUploadDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'File upload confirmed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
      },
    },
  })
  async confirmFileUpload(
    @Param('id') id: string,
    @Body() confirmDto: ConfirmFileUploadDto,
  ) {
    return await this.programService.confirmFileUpload(id, confirmDto)
  }

  // Video Streaming Endpoints (Placeholder)

  @Post(':id/initiate-video-streaming')
  @ApiOperation({
    summary:
      'Initiate video streaming upload (placeholder for streaming provider)',
  })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({ type: InitiateVideoStreamingDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Video streaming initiated successfully',
    type: StreamingInitiationResponse,
  })
  async initiateVideoStreaming(
    @Param('id') id: string,
    @Body() streamingDto: InitiateVideoStreamingDto,
  ): Promise<StreamingInitiationResponse> {
    return await this.programService.initiateVideoStreaming(id, streamingDto)
  }

  @Post(':id/confirm-video-streaming')
  @ApiOperation({
    summary: 'Confirm video streaming upload and associate with program',
  })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({ type: ConfirmVideoStreamingDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Video streaming confirmed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
      },
    },
  })
  async confirmVideoStreaming(
    @Param('id') id: string,
    @Body() confirmDto: ConfirmVideoStreamingDto,
  ) {
    return await this.programService.confirmVideoStreaming(id, confirmDto)
  }

  @Patch(':id/sessions')
  @ApiOperation({
    summary: 'Create/update program sessions (Step 3: Sessions)',
  })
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

  @Patch(':id/sessions/reorder')
  @ApiOperation({ summary: 'Reorder program sessions (drag and drop)' })
  @ApiParam({ name: 'id', description: 'Program ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        sessions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              sessionId: { type: 'string', description: 'Session ID' },
              newOrder: {
                type: 'number',
                description: 'New session order/number',
              },
            },
            required: ['sessionId', 'newOrder'],
          },
        },
      },
      required: ['sessions'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Sessions reordered successfully',
    type: ProgramEntity,
  })
  async reorderProgramSessions(
    @Param('id') id: string,
    @Body() body: { sessions: { sessionId: string; newOrder: number }[] },
  ): Promise<ProgramEntity> {
    return await this.programService.reorderProgramSessions(id, body.sessions)
  }

  @Patch(':id/materials')
  @ApiOperation({
    summary: 'Create/update session materials (Step 4: Session Materials)',
  })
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
    return await this.programService.createProgramSessionMaterials(
      id,
      createDto,
    )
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

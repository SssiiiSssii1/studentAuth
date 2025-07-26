import { CacheTTL, Paginate, Roles, SwaggerDocumentationPaginationQuery } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { Role } from '@common/enums'
import { AccessTokenGuard, RolesGuard } from '@common/guards'
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import {
  CreateProgramDto,
  ProgramDetailDto,
  ProgramFilterDto,
  ProgramSummaryDto,
  UpdateProgramDetailsDto,
  UpdateProgramDto,
} from '../dtos'
import { ProgramEntity } from '../entities/program.entity'
import { ProgramService } from '../services/program.service'

@ApiTags('programs')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('programs')
export class ProgramController {
  constructor(private readonly programService: ProgramService) { }

  @Get()
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({
    summary: 'Get all programs in summary format with pagination and filtering',
    description:
      'Retrieve a paginated list of programs with essential information and filtering options',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved paginated programs',
    schema: {
      type: 'object',
      properties: {
        totalCount: { type: 'number', example: 25 },
        pages: { type: 'number', example: 3 },
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/ProgramSummaryDto' },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllPrograms(
    @Paginate() pagination: Pagination,
    @Query() filter: ProgramFilterDto,
  ): Promise<{ totalCount: number; pages: number; items: ProgramSummaryDto[] }> {
    return this.programService.findFilteredPrograms(filter, pagination)
  }

  @Get(':id')
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get program details with session summaries and signed URLs',
    description:
      'Retrieve detailed program information including sessions, materials, and signed URLs for media',
  })
  @ApiResponse({
    status: 200,
    type: ProgramDetailDto,
    description: 'The program with detailed information and session summaries',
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
    description: 'Program not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ProgramDetailDto> {
    return this.programService.findProgramWithSessions(id)
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new program (Step 1: Basic Information)',
    description:
      'Create a new program with basic information - this is the first step in program creation',
  })
  @ApiBody({ type: CreateProgramDto })
  @ApiResponse({
    status: 201,
    description: 'Program created successfully',
    type: ProgramEntity,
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
    description: 'Conflict - Program with this title already exists',
  })
  async createProgram(@Body() createDto: CreateProgramDto): Promise<ProgramEntity> {
    return this.programService.createProgram(createDto)
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update program',
    description: 'Update basic program information',
  })
  @ApiBody({ type: UpdateProgramDto })
  @ApiResponse({
    status: 200,
    type: ProgramEntity,
    description: 'The program has been successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid UUID format or validation errors',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @ApiResponse({
    status: 404,
    description: 'Program not found',
  })
  async updateProgram(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateProgramDto,
  ): Promise<ProgramEntity> {
    return this.programService.updateProgram(id, updateDto)
  }

  @Patch(':id/details')
  @ApiOperation({
    summary: 'Update program details (Step 2: Course Details)',
    description: 'Update detailed program information including course content and media',
  })
  @ApiBody({ type: UpdateProgramDetailsDto })
  @ApiResponse({
    status: 200,
    description: 'Program details updated successfully',
    type: ProgramEntity,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid UUID format or validation errors',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @ApiResponse({
    status: 404,
    description: 'Program not found',
  })
  async updateProgramDetails(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateProgramDetailsDto,
  ): Promise<ProgramEntity> {
    return this.programService.updateProgramDetails(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete program',
    description: 'Soft delete a program by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'The program has been successfully deleted.',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Program deleted successfully' },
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
    description: 'Program not found',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    const conditions: FindOptionsWhere<ProgramEntity> = {
      id,
    } as FindOptionsWhere<ProgramEntity>
    await this.programService.softDeleteBy(conditions)
    return { message: 'Program deleted successfully' }
  }

  @Delete(':id/course-card-photo')
  @ApiOperation({
    summary: 'Delete program course card photo',
    description: 'Remove the course card photo from a program',
  })
  @ApiResponse({
    status: 200,
    description: 'Course card photo deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Course card photo deleted successfully' },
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
    description: 'Program not found',
  })
  async removeCourseCardPhoto(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ message: string }> {
    await this.programService.deleteFileField(id, 'course_card_photo')
    return { message: 'Course card photo deleted successfully' }
  }

  @Delete(':id/course-details-gif')
  @ApiOperation({
    summary: 'Delete program course details GIF',
    description: 'Remove the course details GIF from a program',
  })
  @ApiResponse({
    status: 200,
    description: 'Course details GIF deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Course details GIF deleted successfully' },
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
    description: 'Program not found',
  })
  async removeCourseDetailsGif(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ message: string }> {
    await this.programService.deleteFileField(id, 'course_details_gif')
    return { message: 'Course details GIF deleted successfully' }
  }

  @Post(':id/finalize')
  @ApiOperation({
    summary: 'Finalize program and set status to COMPLETED',
    description: 'Mark a program as finalized and ready for scheduling',
  })
  @ApiResponse({
    status: 200,
    description: 'Program finalized successfully',
    type: ProgramEntity,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid UUID format or program is incomplete',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @ApiResponse({
    status: 404,
    description: 'Program not found',
  })
  async finalizeProgram(@Param('id', ParseUUIDPipe) id: string): Promise<ProgramEntity> {
    return this.programService.finalizeProgram(id)
  }
}

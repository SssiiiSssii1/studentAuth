import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseInterceptors,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import { Paginate } from '../../../common/decorators'
import { CacheTTL } from '../../../common/decorators/cacheKey.decorator'
import { SwaggerDocumentationPaginationQuery } from '../../../common/decorators/swagger-paginate-decorator'
import { Pagination } from '../../../common/dtos'
import { CustomCacheInterceptor } from '../../../common/interceptors/cache.interceptor'
import {
  CreateProgramDto,
  ProgramFilterDto,
  UpdateProgramDetailsDto,
  UpdateProgramDto,
  ProgramDetailDto,
  ProgramSummaryDto,
} from '../dtos'
import { ProgramEntity } from '../entities/program.entity'
import { ProgramService } from '../services/program.service'

@ApiTags('programs')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
@Controller('programs')
export class ProgramController {
  constructor(private readonly programService: ProgramService) { }

  @Get()
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({ summary: 'Get all programs in summary format with pagination and filtering' })
  @ApiResponse({
    status: 200,
    type: ProgramSummaryDto,
    isArray: true,
    description: 'List of programs in summary format',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllPrograms(
    @Paginate() pagination: Pagination,
    @Query() filter: ProgramFilterDto,
  ) {
    return this.programService.findFilteredPrograms(filter, pagination)
  }

  @Get(':id')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({ summary: 'Get program details with session summaries and signed URLs' })
  @ApiResponse({
    status: 200,
    type: ProgramDetailDto,
    description: 'The program with detailed information and session summaries',
  })
  @ApiResponse({ status: 404, description: 'Program not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.programService.findProgramWithSessions(id)
  }

  @Post()
  @ApiOperation({ summary: 'Create a new program (Step 1: Basic Information)' })
  @ApiBody({ type: CreateProgramDto })
  @ApiResponse({
    status: 201,
    description: 'Program created successfully',
    type: ProgramEntity,
  })
  async createProgram(
    @Body() createDto: CreateProgramDto,
  ): Promise<ProgramEntity> {
    return this.programService.createProgram(createDto)
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update program' })
  @ApiResponse({
    status: 200,
    type: ProgramEntity,
    description: 'The program has been successfully updated.',
  })
  @ApiResponse({ status: 404, description: 'Program not found' })
  @ApiBody({ type: UpdateProgramDto })
  async updateProgram(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateProgramDto,
  ) {
    return this.programService.updateProgram(id, updateDto)
  }

  @Patch(':id/details')
  @ApiOperation({ summary: 'Update program details (Step 2: Course Details)' })
  @ApiResponse({
    status: 200,
    description: 'Program details updated successfully',
    type: ProgramEntity,
  })
  @ApiBody({ type: UpdateProgramDetailsDto })
  async updateProgramDetails(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateProgramDetailsDto,
  ): Promise<ProgramEntity> {
    return this.programService.updateProgramDetails(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete program' })
  @ApiResponse({
    status: 200,
    description: 'The program has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Program not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const conditions: FindOptionsWhere<ProgramEntity> = {
      id,
    } as FindOptionsWhere<ProgramEntity>
    return this.programService.softDeleteBy(conditions)
  }

  @Post(':id/finalize')
  @ApiOperation({ summary: 'Finalize program and set status to COMPLETED' })
  @ApiResponse({
    status: 200,
    description: 'Program finalized successfully',
    type: ProgramEntity,
  })
  async finalizeProgram(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProgramEntity> {
    return this.programService.finalizeProgram(id)
  }
}

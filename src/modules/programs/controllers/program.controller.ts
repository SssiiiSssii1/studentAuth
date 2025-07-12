import { FilterQuery, Paginate } from '@common/decorators'
import { Pagination } from '@common/dtos'
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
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
import { CreateProgramDto, ProgramFilterDto, UpdateProgramDto } from '../dtos'
import { ProgramEntity } from '../entities/program.entity'
import { ProgramService } from '../services/program.service'

@ApiTags('Programs')
@Controller('programs')
export class ProgramController {
  constructor(private readonly programService: ProgramService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new program' })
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
  @ApiOperation({ summary: 'Update program by ID' })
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

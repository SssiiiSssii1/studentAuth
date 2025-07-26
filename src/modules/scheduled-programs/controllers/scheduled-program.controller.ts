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
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import {
  CreateScheduledProgramDto,
  ScheduledProgramDetailDto,
  ScheduledProgramFilterDto,
  ScheduledProgramResponseDto,
  ScheduledProgramSummaryDto,
  UpdateScheduledProgramDto,
} from '../dtos'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramService } from '../services/scheduled-program.service'

@ApiTags('scheduled-programs')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('scheduled-programs')
export class ScheduledProgramController {
  constructor(private readonly scheduledProgramService: ScheduledProgramService) { }

  @Get()
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({
    summary: 'Get all scheduled programs with pagination and filtering (lightweight)',
    description: 'Retrieve a paginated list of scheduled programs with essential information',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved paginated scheduled programs',
    schema: {
      type: 'object',
      properties: {
        totalCount: { type: 'number', example: 10 },
        pages: { type: 'number', example: 2 },
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/ScheduledProgramSummaryDto' },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllScheduledPrograms(
    @Paginate() pagination: Pagination,
    @Query() filter: ScheduledProgramFilterDto,
  ): Promise<{ totalCount: number; pages: number; items: ScheduledProgramSummaryDto[] }> {
    return await this.scheduledProgramService.findAllSummary(filter, pagination)
  }

  @Get(':id')
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get scheduled program by id with complete details',
    description:
      'Retrieve a specific scheduled program with all sessions (selected and unselected) in flattened format',
  })
  @ApiResponse({
    status: 200,
    type: ScheduledProgramDetailDto,
    description: 'The found scheduled program with complete information including all sessions',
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
    description: 'Scheduled program not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ScheduledProgramDetailDto> {
    return await this.scheduledProgramService.findOneDetail(id)
  }

  // @Get(':id/full')
  // @CacheTTL(60 * 60 * 1000) // 60 minutes
  // @ApiOperation({ summary: 'Get scheduled program with all original data (for admin)' })
  // @ApiResponse({
  //   status: 200,
  //   type: ScheduledProgramResponseDto,
  //   description: 'The found scheduled program with all original data',
  // })
  // @ApiResponse({ status: 404, description: 'Scheduled program not found' })
  // async findOneFull(@Param('id', ParseUUIDPipe) id: string): Promise<ScheduledProgramResponseDto> {
  //   const scheduledProgram = await this.scheduledProgramService.findOneBy({ id })
  //   return this.transformToResponseDto(scheduledProgram)
  // }

  @Post()
  @ApiOperation({ summary: 'Create a new scheduled program' })
  @ApiBody({ type: CreateScheduledProgramDto })
  @ApiResponse({
    status: 201,
    description: 'Scheduled program created successfully with pricing information',
    type: ScheduledProgramResponseDto,
  })
  async createScheduledProgram(
    @Body() createDto: CreateScheduledProgramDto,
  ): Promise<ScheduledProgramResponseDto> {
    const scheduledProgram = await this.scheduledProgramService.createScheduledProgram(createDto)
    return this.transformToResponseDto(scheduledProgram)
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update scheduled program dynamically',
    description:
      'Supports all update scenarios: add/remove sessions, change times, add/remove instructors, etc.',
  })
  @ApiResponse({
    status: 200,
    type: ScheduledProgramResponseDto,
    description: 'The scheduled program has been successfully updated.',
  })
  @ApiResponse({ status: 404, description: 'Scheduled program not found' })
  @ApiBody({ type: UpdateScheduledProgramDto })
  async updateScheduledProgram(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateScheduledProgramDto,
  ): Promise<ScheduledProgramResponseDto> {
    const scheduledProgram = await this.scheduledProgramService.updateScheduledProgram(
      id,
      updateDto,
    )
    return this.transformToResponseDto(scheduledProgram)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete scheduled program' })
  @ApiResponse({
    status: 200,
    description: 'The scheduled program has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Scheduled program not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const conditions: FindOptionsWhere<ScheduledProgramEntity> = {
      id,
    } as FindOptionsWhere<ScheduledProgramEntity>
    return this.scheduledProgramService.softDeleteBy(conditions)
  }

  private transformToResponseDto(
    scheduledProgram: ScheduledProgramEntity,
  ): ScheduledProgramResponseDto {
    const originalPrice = scheduledProgram.program?.price
      ? Number(scheduledProgram.program.price)
      : 0
    const discountPercentage = Number(scheduledProgram.discount) || 0

    let discountedPrice = originalPrice
    let discountAmount = 0

    if (discountPercentage > 0 && originalPrice > 0) {
      discountedPrice = originalPrice * (1 - discountPercentage / 100)
      discountAmount = originalPrice - discountedPrice
    }

    return {
      ...scheduledProgram,
      original_price: originalPrice,
      discounted_price: Number(discountedPrice.toFixed(2)),
      discount_amount: Number(discountAmount.toFixed(2)),
      has_discount: discountPercentage > 0,
    } as ScheduledProgramResponseDto
  }
}

import { CacheTTL, Paginate, Roles, SwaggerDocumentationPaginationQuery } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { Role } from '@common/enums'
import { RolesGuard } from '@common/guards'
import { ScheduledProgramResponseSchema, SmartResponse } from '@common/smart-docs'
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
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'
import { FindOptionsWhere } from 'typeorm'
import {
  CreateScheduledProgramDto,
  ScheduledProgramDetailDto,
  ScheduledProgramFilterDto,
  ScheduledProgramPaginatedResponseDto,
  ScheduledProgramResponse,
  UpdateScheduledProgramDto,
} from '../dtos'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramService } from '../services/scheduled-program.service'

@ApiTags('scheduled-programs')
@ApiBearerAuth()
@UseGuards(RolesGuard)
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
  @SmartResponse({
    success: ScheduledProgramPaginatedResponseDto,
    successDescription: 'Successfully retrieved paginated scheduled programs',
    includeCommonErrors: true,
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllScheduledPrograms(
    @Paginate() pagination: Pagination,
    @Query() filter: ScheduledProgramFilterDto,
  ): Promise<ScheduledProgramPaginatedResponseDto> {
    return await this.scheduledProgramService.findAllSummary(filter, pagination)
  }

  @Get(':id')
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get scheduled program by id with complete details',
    description:
      'Retrieve a specific scheduled program with all sessions (selected and unselected) in flattened format',
  })
  @SmartResponse({
    success: ScheduledProgramDetailDto,
    successDescription:
      'The found scheduled program with complete information including all sessions',
    includeCommonErrors: true,
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ScheduledProgramDetailDto> {
    return await this.scheduledProgramService.findOneDetail(id)
  }

  // @Get(':id/full')
  // @CacheTTL(60 * 60 * 1000) // 60 minutes
  // @ApiOperation({ summary: 'Get scheduled program with all original data (for admin)' })
  // @SmartResponse({
  //   success: ScheduledProgramResponse,
  //   successDescription: 'The found scheduled program with all original data',
  //   includeCommonErrors: true
  // })
  // async findOneFull(@Param('id', ParseUUIDPipe) id: string): Promise<ScheduledProgramResponse> {
  //   const scheduledProgram = await this.scheduledProgramService.findOneBy({ id })
  //   return this.transformToResponseDto(scheduledProgram)
  // }

  @Post()
  @ApiOperation({ summary: 'Create a new scheduled program' })
  @ApiBody({ type: CreateScheduledProgramDto })
  @SmartResponse({
    success: ScheduledProgramResponseSchema,
    successStatus: 201,
    successDescription: 'Scheduled program created successfully with pricing information',
    includeCommonErrors: true,
  })
  async createScheduledProgram(
    @Body() createDto: CreateScheduledProgramDto,
  ): Promise<ScheduledProgramResponse> {
    const scheduledProgram = await this.scheduledProgramService.createScheduledProgram(createDto)
    return this.transformToResponseDto(scheduledProgram)
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update scheduled program dynamically',
    description:
      'Supports all update scenarios: add/remove sessions, change times, add/remove instructors, etc.',
  })
  @SmartResponse({
    success: ScheduledProgramResponseSchema,
    successDescription: 'The scheduled program has been successfully updated.',
    includeCommonErrors: true,
  })
  @ApiBody({ type: UpdateScheduledProgramDto })
  async updateScheduledProgram(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateScheduledProgramDto,
  ): Promise<ScheduledProgramResponse> {
    const scheduledProgram = await this.scheduledProgramService.updateScheduledProgram(
      id,
      updateDto,
    )
    return this.transformToResponseDto(scheduledProgram)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete scheduled program' })
  @SmartResponse({
    success: Object,
    successDescription: 'The scheduled program has been successfully deleted.',
    includeCommonErrors: true,
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const conditions: FindOptionsWhere<ScheduledProgramEntity> = {
      id,
    } as FindOptionsWhere<ScheduledProgramEntity>
    return this.scheduledProgramService.softDeleteBy(conditions)
  }

  private transformToResponseDto(
    scheduledProgram: ScheduledProgramEntity,
  ): ScheduledProgramResponse {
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
    } as ScheduledProgramResponse
  }
}

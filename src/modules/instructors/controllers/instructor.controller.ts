import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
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
import { CacheTTL } from '../../../common/decorators/cacheKey.decorator'
import { Paginate } from '../../../common/decorators/paginate'
import { SwaggerDocumentationPaginationQuery } from '../../../common/decorators/swagger-paginate-decorator'
import { Pagination } from '../../../common/dtos'
import { CustomCacheInterceptor } from '../../../common/interceptors/cache.interceptor'
import {
  CreateInstructorDto,
  InstructorFilterDto,
  UpdateInstructorDto,
} from '../dtos'
import { InstructorEntity } from '../entities/instructor.entity'
import { InstructorService } from '../services/instructor.service'

@ApiTags('instructors')
@ApiBearerAuth()
@UseInterceptors(ClassSerializerInterceptor)
@Controller('instructors')
export class InstructorController {
  constructor(private readonly instructorService: InstructorService) { }

  @Get()
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(30 * 60 * 1000) // 30 minutes
  @ApiOperation({
    summary: 'Get all instructors with pagination and filtering',
  })
  @ApiResponse({
    status: 200,
    type: InstructorEntity,
    isArray: true,
    description: 'List of instructors',
  })
  @SwaggerDocumentationPaginationQuery()
  async findAllInstructors(
    @Paginate() pagination: Pagination,
    @Query() filter: InstructorFilterDto,
  ) {
    return this.instructorService.findFilteredInstructors(filter, pagination)
  }

  @Get(':id')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(60 * 60 * 1000) // 1 hour
  @ApiOperation({ summary: 'Get instructor by id' })
  @ApiResponse({
    status: 200,
    type: InstructorEntity,
    description: 'The found instructor',
  })
  @ApiResponse({ status: 404, description: 'Instructor not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.instructorService.findOneBy({ id })
  }

  @Post()
  @ApiOperation({ summary: 'Create a new instructor' })
  @ApiBody({ type: CreateInstructorDto })
  @ApiResponse({
    status: 201,
    description: 'Instructor created successfully',
    type: InstructorEntity,
  })
  async createInstructor(
    @Body() createDto: CreateInstructorDto,
  ): Promise<InstructorEntity> {
    return this.instructorService.createInstructor(createDto)
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update instructor' })
  @ApiResponse({
    status: 200,
    type: InstructorEntity,
    description: 'The instructor has been successfully updated.',
  })
  @ApiResponse({ status: 404, description: 'Instructor not found' })
  @ApiBody({ type: UpdateInstructorDto })
  async updateInstructor(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateInstructorDto,
  ) {
    return this.instructorService.updateInstructor(id, updateDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete instructor' })
  @ApiResponse({
    status: 200,
    description: 'The instructor has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Instructor not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const conditions: FindOptionsWhere<InstructorEntity> = {
      id,
    } as FindOptionsWhere<InstructorEntity>
    return this.instructorService.softDeleteBy(conditions)
  }

  @Get('search/name/:name')
  @UseInterceptors(CustomCacheInterceptor)
  @CacheTTL(15 * 60 * 1000) // 15 minutes
  @ApiOperation({ summary: 'Search instructors by name' })
  @ApiResponse({
    status: 200,
    description: 'Instructors found successfully',
    type: [InstructorEntity],
  })
  async searchInstructorsByName(
    @Param('name') name: string,
  ): Promise<InstructorEntity[]> {
    return this.instructorService.findInstructorsByName(name)
  }
}

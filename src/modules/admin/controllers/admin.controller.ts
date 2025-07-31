import { FilterQuery, Roles, SwaggerDocumentationPaginationQuery } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { Role } from '@common/enums'
import { RolesGuard } from '@common/guards'
import { SmartResponse } from '@common/smart-docs'
import { Controller, Get, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { AdminFilterDto, AdminPaginatedResponseDto, AdminResponseSchema } from '../dtos'
import { AdminEntity } from '../entities/admin.entity'
import { AdminService } from '../services/admin.service'

@ApiTags('Admin Management')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
    constructor(private adminService: AdminService) { }

    @ApiOperation({
        summary: 'Get all admins with pagination and filtering',
        description: 'Retrieve a paginated list of admins with optional filtering by email',
    })
    @SmartResponse({
        success: AdminPaginatedResponseDto,
        successDescription: 'Successfully retrieved paginated admins',
        includeCommonErrors: true,
    })
    @SwaggerDocumentationPaginationQuery()
    @Roles(Role.ADMIN)
    @Get()
    async findAll(
        @FilterQuery() filter: AdminFilterDto,
        @Query() pagination: Pagination,
    ): Promise<AdminPaginatedResponseDto> {
        const whereClause = filter.toWhereClause()
        return await this.adminService.findAllWithPagination(whereClause, ['refreshTokens'], pagination) as any
    }

    @ApiOperation({
        summary: 'Get admin by ID',
        description: 'Retrieve a specific admin by their unique identifier',
    })
    @SmartResponse({
        success: AdminResponseSchema,
        successDescription: 'Admin found successfully',
        includeCommonErrors: true,
    })
    @Roles(Role.ADMIN)
    @Get(':id')
    async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AdminResponseSchema> {
        return await this.adminService.findOneBy({ id }) as any
    }
}

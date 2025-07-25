import { FilterQuery, Roles, SwaggerDocumentationPaginationQuery } from '@common/decorators'
import { Pagination } from '@common/dtos'
import { Role } from '@common/enums'
import { AccessTokenGuard, RolesGuard } from '@common/guards'
import { Controller, Get, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { AdminFilterDto } from '../dtos/admin-filter.dto'
import { AdminEntity } from '../entities/admin.entity'
import { AdminService } from '../services/admin.service'

@ApiTags('Admin Management')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
    constructor(private adminService: AdminService) { }

    @ApiOperation({
        summary: 'Get all admins with pagination and filtering',
        description: 'Retrieve a paginated list of admins with optional filtering by email',
    })
    @ApiResponse({
        status: 200,
        description: 'Successfully retrieved paginated admins',
        schema: {
            type: 'object',
            properties: {
                totalCount: { type: 'number', example: 25 },
                pages: { type: 'number', example: 3 },
                items: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/AdminEntity' },
                },
            },
        },
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid or missing authentication token',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - Insufficient permissions (Admin role required)',
    })
    @SwaggerDocumentationPaginationQuery()
    @Roles(Role.ADMIN)
    @Get()
    async findAll(
        @FilterQuery() filter: AdminFilterDto,
        @Query() pagination: Pagination,
    ): Promise<{ totalCount: number; pages: number; items: AdminEntity[] }> {
        const whereClause = filter.toWhereClause()
        return await this.adminService.findAllWithPagination(whereClause, ['refreshTokens'], pagination)
    }

    @ApiOperation({
        summary: 'Get admin by ID',
        description: 'Retrieve a specific admin by their unique identifier',
    })
    @ApiResponse({
        status: 200,
        description: 'Admin found successfully',
        type: AdminEntity,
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
        status: 403,
        description: 'Forbidden - Insufficient permissions (Admin role required)',
    })
    @ApiResponse({
        status: 404,
        description: 'Admin not found',
    })
    @Roles(Role.ADMIN)
    @Get(':id')
    async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AdminEntity> {
        return await this.adminService.findOneBy({ id })
    }
}

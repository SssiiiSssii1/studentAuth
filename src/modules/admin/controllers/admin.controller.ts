import { FilterQuery } from '@common/decorators/FilterQuery.decorator'
import { Roles } from '@common/decorators/roles.decorator'
import { SwaggerDocumentationPaginationQuery } from '@common/decorators/swagger-paginate-decorator'
import { Pagination } from '@common/dtos/pagination.dto'
import { AccessTokenGuard } from '@common/guards/access-token.guard'
import { RolesGuard } from '@common/guards/roles.guard'
import { Role } from '@modules/auth/role.enum'
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { AdminFilterDto } from '../dtos/admin-filter.dto'
import { AdminEntity } from '../entities/admin.entity'
import { AdminService } from '../services/admin.service'

@ApiTags('Admin Management')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(AccessTokenGuard, RolesGuard)
export class AdminController {
    constructor(private adminService: AdminService) { }

    @ApiOperation({
        summary: 'Get all admins with pagination and filtering',
        description: 'Retrieve a paginated list of admins with optional filtering by email',
    })
    @ApiResponse({
        status: 200,
        description: 'Successfully retrieved admins',
        type: AdminEntity,
        isArray: true,
    })
    @SwaggerDocumentationPaginationQuery()
    @Roles(Role.ADMIN)
    @Get()
    async findAll(@FilterQuery() filter: AdminFilterDto, @Query() pagination: Pagination) {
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
        status: 404,
        description: 'Admin not found',
    })
    @Roles(Role.ADMIN)
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<AdminEntity> {
        return await this.adminService.findOneBy({ id })
    }
}

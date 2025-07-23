import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, HttpCode, HttpStatus } from "@nestjs/common";
import { AdminService } from "./admin.service";
import { AccessTokenGuard } from "../../common/guards/access-token.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Role } from "../Auth/Domain/Enums/role.enum";
import { Roles } from "../../common/decorators/roles.decorator";
import { AdminEntity } from "./Domian/Entities/admin.entity";
import { AdminDto } from "./dtos/admin.dto";
import { AdminFilterDto } from "./dtos/admin-filter.dto";
import { Pagination } from "../../common/dtos/pagination.dto";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { FilterQuery } from "../../common/decorators/FilterQuery.decorator";
import { SwaggerDocumentationPaginationQuery } from "../../common/decorators/swagger-paginate-decorator";

@ApiTags('Admin Management')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(AccessTokenGuard, RolesGuard)
export class AdminController {
    constructor(private adminService: AdminService) { }

    @ApiOperation({
        summary: 'Get all admins with pagination and filtering',
        description: 'Retrieve a paginated list of admins with optional filtering by email, name, or role'
    })
    @ApiResponse({
        status: 200,
        description: 'Successfully retrieved admins',
        type: AdminEntity,
        isArray: true
    })
    @SwaggerDocumentationPaginationQuery()
    @Roles(Role.ADMIN)
    @Get()
    async findAll(
        @FilterQuery() filter: AdminFilterDto,
        @Query() pagination: Pagination
    ) {
        const whereClause = filter.toWhereClause();
        return await this.adminService.findAllWithPagination(
            whereClause as any,
            ['refreshTokens'], // relations
            pagination
        );
    }

    @ApiOperation({
        summary: 'Get admin by ID',
        description: 'Retrieve a specific admin by their unique identifier'
    })
    @ApiResponse({
        status: 200,
        description: 'Admin found successfully',
        type: AdminEntity
    })
    @ApiResponse({
        status: 404,
        description: 'Admin not found'
    })
    @Roles(Role.ADMIN)
    @Get(':id')
    async findOne(@Param('id') id: string): Promise<AdminEntity> {
        return await this.adminService.findOneBy({ id });
    }

    @ApiOperation({
        summary: 'Create new admin',
        description: 'Create a new admin account with the provided details'
    })
    @ApiResponse({
        status: 201,
        description: 'Admin created successfully',
        type: AdminEntity
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid input data'
    })
    @ApiResponse({
        status: 409,
        description: 'Email already exists'
    })
    @Roles(Role.ADMIN)
    @Post()
    async create(@Body() createAdminDto: AdminDto): Promise<AdminEntity> {
        return await this.adminService.create(createAdminDto);
    }

    @ApiOperation({
        summary: 'Update admin',
        description: 'Update an existing admin\'s information'
    })
    @ApiResponse({
        status: 200,
        description: 'Admin updated successfully',
        type: AdminEntity
    })
    @ApiResponse({
        status: 404,
        description: 'Admin not found'
    })
    @Roles(Role.ADMIN)
    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() updateAdminDto: Partial<AdminDto>
    ): Promise<AdminEntity | null> {
        return await this.adminService.updateBy({ id }, updateAdminDto);
    }

    @ApiOperation({
        summary: 'Soft delete admin',
        description: 'Soft delete an admin (mark as deleted without permanent removal)'
    })
    @ApiResponse({
        status: 200,
        description: 'Admin soft deleted successfully'
    })
    @ApiResponse({
        status: 404,
        description: 'Admin not found'
    })
    @Roles(Role.ADMIN)
    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    async softDelete(@Param('id') id: string) {
        return await this.adminService.softDeleteBy({ id });
    }

    @ApiOperation({
        summary: 'Restore soft deleted admin',
        description: 'Restore a previously soft-deleted admin'
    })
    @ApiResponse({
        status: 200,
        description: 'Admin restored successfully'
    })
    @ApiResponse({
        status: 404,
        description: 'Admin not found'
    })
    @Roles(Role.ADMIN)
    @Put(':id/restore')
    async restore(@Param('id') id: string) {
        return await this.adminService.restoreSoftDeleteBy({ id });
    }

    @ApiOperation({
        summary: 'Get admin count',
        description: 'Get the total count of admins with optional filtering'
    })
    @ApiResponse({
        status: 200,
        description: 'Count retrieved successfully',
        schema: {
            type: 'object',
            properties: {
                count: { type: 'number', example: 25 }
            }
        }
    })
    @Roles(Role.ADMIN)
    @Get('count/total')
    async getCount(@FilterQuery() filter: AdminFilterDto) {
        const whereClause = filter.toWhereClause();
        const count = await this.adminService.count(whereClause as any);
        return { count };
    }

    @ApiOperation({
        summary: 'Find admin by email',
        description: 'Find an admin by their email address'
    })
    @ApiResponse({
        status: 200,
        description: 'Admin found',
        type: AdminEntity
    })
    @ApiResponse({
        status: 404,
        description: 'Admin not found'
    })
    @Roles(Role.ADMIN)
    @Get('email/:email')
    async findByEmail(@Param('email') email: string): Promise<AdminEntity | null> {
        return await this.adminService.findByEmail(email);
    }
}
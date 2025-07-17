import { Controller, Get, UseGuards } from "@nestjs/common";
import { AdminService } from "./admin.service";
import { JwtAuthGuard } from "../Auth/Infrastructure/Guards/jwt.guard";
import { RolesGuard } from "../Auth/Infrastructure/Guards/role.guard";
import { Role } from "../Auth/Domain/Enums/role.enum";
import { Roles } from "../Auth/Infrastructure/Decorators/role.decorator";
import { AdminEntity } from "./Domian/Entities/admin.entity";
import { ApiResponse, ApiTags } from "@nestjs/swagger";

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
    constructor(private adminS: AdminService) { }

    @ApiResponse({ status: 201, description: 'Return all admins', type: [AdminEntity] })
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @Get('getMe')
    findAll(): Promise<AdminEntity[]> {
        return this.adminS.getMe();
    }
}
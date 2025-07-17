import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AdminEntity } from "./Domian/Entities/admin.entity";
import { AdminService } from "./admin.service";
import { AdminController } from "./admin.controller";
import { AdminRepo } from "./Infrastructure/Repos/admin.repo";

@Module({
    imports: [TypeOrmModule.forFeature([AdminEntity])],
    controllers: [AdminController],
    providers: [
        AdminService,
        AdminRepo,
        { provide: 'IAdminRepo', useClass: AdminRepo }
    ],
    exports: ['IAdminRepo']
})
export class AdminModule {

}
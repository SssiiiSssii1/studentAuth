import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AdminEntity } from "./Domian/Entities/admin.entity";
import { AdminService } from "./admin.service";
import { AdminController } from "./admin.controller";
import { AdminRepo } from "./Infrastructure/Repos/admin.repo";
import { HashService } from "../../common/services/hashing.service";

@Module({
    imports: [TypeOrmModule.forFeature([AdminEntity])],
    controllers: [AdminController],
    providers: [
        AdminService,
        AdminRepo,
        HashService,
        {
            provide: 'IAdminRepo',
            useClass: AdminRepo
        }
    ],
    exports: [AdminService, AdminRepo, 'IAdminRepo']
})
export class AdminModule {

}
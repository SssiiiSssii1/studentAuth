import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AdminEntity } from "./entities/admin.entity";
import { AdminService } from "./services/admin.service";
import { AdminController } from "./controllers/admin.controller";
import { AdminRepo } from "./repositories/admin.repo";
import { HashService } from "@common/services/hashing.service";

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
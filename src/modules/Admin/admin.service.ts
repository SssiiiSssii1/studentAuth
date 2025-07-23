import { Injectable } from "@nestjs/common";
import { AdminEntity } from "./Domian/Entities/admin.entity";
import { AdminRepo } from "./Infrastructure/Repos/admin.repo";
import { AbstractService } from "../../common/abstract/abstract.service";

@Injectable()
export class AdminService extends AbstractService<AdminEntity> {
    constructor(private adminRepo: AdminRepo) {
        super(adminRepo);
    }

    async findByEmail(email: string): Promise<AdminEntity | null> {
        return await this.adminRepo.findByEmail(email);
    }

    async findByResetToken(token: string): Promise<AdminEntity | null> {
        return await this.adminRepo.findByResetToken(token);
    }

}
import { Injectable } from "@nestjs/common";
import { AdminEntity } from "../entities/admin.entity";
import { AdminRepo } from "../repositories/admin.repo";
import { AbstractService } from "@common/abstract/abstract.service";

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
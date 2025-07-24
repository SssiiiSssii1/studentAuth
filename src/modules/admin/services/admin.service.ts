import { Injectable } from "@nestjs/common";
import { AdminEntity } from "../entities/admin.entity";
import { AdminRepo } from "../repositories/admin.repo";
import { AbstractService } from "@common/abstract/abstract.service";
import { FindOptionsWhere } from "typeorm";

@Injectable()
export class AdminService extends AbstractService<AdminEntity> {
    constructor(private adminRepo: AdminRepo) {
        super(adminRepo);
    }

    findOneWithoutThrowingError(condition: FindOptionsWhere<AdminEntity>) {
        return this.adminRepo.findOneBy(condition)
    }
}
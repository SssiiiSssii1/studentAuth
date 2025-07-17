import { Inject, Injectable } from "@nestjs/common";
import { IAdminRepo } from "./Domian/Interfaces/adminRepo.interface";
import { AdminEntity } from "./Domian/Entities/admin.entity";

@Injectable()
export class AdminService {

    constructor(@Inject('IAdminRepo') private adminRepo: IAdminRepo) { }

    getMe(): Promise<AdminEntity[]> {
        return this.adminRepo.findAll();
    }
}
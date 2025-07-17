import { InjectRepository } from "@nestjs/typeorm";
import { IAdminRepo } from "../../Domian/Interfaces/adminRepo.interface";
import { Repository } from "typeorm";
import { AdminEntity } from "../../Domian/Entities/admin.entity";

export class AdminRepo implements IAdminRepo {

    constructor(@InjectRepository(AdminEntity) private repo: Repository<AdminEntity>) { }

    async findByEmail(email: string): Promise<AdminEntity | null> {
        const admin = await this.repo.findOneBy({ email });
        return admin ? admin : null;
    }

    async findAll(): Promise<AdminEntity[]> {
        return await this.repo.find();
    }

    async update(admin: AdminEntity): Promise<AdminEntity> {
        return this.repo.save(admin);
    }

    async findByResetToken(token: string): Promise<AdminEntity | null> {
        return this.repo.findOneBy({ reset_pass_token: token });
    }


}
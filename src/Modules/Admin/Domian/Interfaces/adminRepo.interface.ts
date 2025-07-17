import { AdminEntity } from "../Entities/admin.entity";

export interface IAdminRepo {
    findByEmail(email: string): Promise<AdminEntity | null>;
    findAll(): Promise<AdminEntity[]>
    update(admin: AdminEntity): Promise<AdminEntity>;
    findByResetToken(token: string): Promise<AdminEntity | null>;
}
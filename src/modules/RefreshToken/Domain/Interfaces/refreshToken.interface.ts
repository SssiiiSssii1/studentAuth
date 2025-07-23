import { AdminEntity } from "../../../Admin/Domian/Entities/admin.entity";

export interface IRefreshToken {
    id?: string;
    token: string;
    expires_at: Date;
    is_revoked?: boolean;
    created_at?: Date;
    updated_at?: Date;
    admin: AdminEntity;
}

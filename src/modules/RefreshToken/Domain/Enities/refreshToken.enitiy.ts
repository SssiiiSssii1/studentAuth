import { Column, Entity, ManyToOne } from "typeorm";
import { AdminEntity } from "../../../Admin/Domian/Entities/admin.entity";
import { AbstractEntity } from "../../../../common/abstract/abstract-entity";

@Entity('refresh_token')
export class RefreshTokenEntity extends AbstractEntity {
    @Column()
    token: string;

    @Column({ type: 'timestamptz' })
    expires_at: Date;

    @Column({ default: false })
    is_revoked: boolean;

    @ManyToOne(() => AdminEntity, (admin) => admin.refreshTokens, {
        onDelete: 'CASCADE'
    })
    admin: AdminEntity
}
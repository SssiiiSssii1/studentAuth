import { Column, Entity, ManyToOne } from "typeorm";
import { AbstractEntity } from "@common/abstract/abstract-entity";
import { ManagementEntity } from "@src/modules/management/entities/management.entity";

@Entity('refresh_token')
export class RefreshTokenEntity extends AbstractEntity {
    @Column()
    token: string;

    @Column()
    user_id: string;

    @Column()
    user_type: string;

    @Column({ type: 'timestamptz' })
    expires_at: Date;

    @Column({ default: false })
    is_revoked: boolean;

    @ManyToOne(() => ManagementEntity, (manager: ManagementEntity) => manager.refreshTokens, {
        onDelete: 'CASCADE'
    })
    manager: ManagementEntity;
}
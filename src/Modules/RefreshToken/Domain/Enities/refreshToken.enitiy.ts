import { BeforeInsert, Column, CreateDateColumn, Entity, ManyToOne, PrimaryColumn, UpdateDateColumn } from "typeorm";
import { uuidv7 } from "uuidv7";
import { AdminEntity } from "../../../Admin/Domian/Entities/admin.entity";

@Entity('refresh_Token_Entity')
export class RefreshTokenEntity {
    @PrimaryColumn('uuid')
    id: string
    @BeforeInsert()
    generateId() {
        this.id = uuidv7();
    }

    @Column()
    token: string;

    @Column({ type: 'timestamp' })
    expires_at: Date;

    @Column({ default: false })
    is_revoked: boolean;

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date

    @UpdateDateColumn({ type: 'timestamp' })
    updated_at: Date

    @ManyToOne(() => AdminEntity, (admin) => admin.refreshTokens, {
        onDelete: 'CASCADE'
    })
    admin: AdminEntity
}
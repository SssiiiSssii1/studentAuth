import { Column, Entity, ManyToOne } from "typeorm";
import { AdminEntity } from "@modules/admin/entities/admin.entity";
import { AbstractEntity } from "@common/abstract/abstract-entity";
import { InstructorEntity } from "@src/modules/instructors/entities/instructor.entity";

@Entity('refresh_token')
export class RefreshTokenEntity extends AbstractEntity {
    @Column()
    token: string;

    @Column({ type: 'timestamptz' })
    expires_at: Date;

    @Column({ default: false })
    is_revoked: boolean;

    @ManyToOne(() => AdminEntity, (admin: AdminEntity) => admin.refreshTokens, {
        onDelete: 'CASCADE',
        nullable: true
    })
    admin: AdminEntity;

    @ManyToOne(() => InstructorEntity, (instructor: InstructorEntity) => instructor.refreshTokens, {
        onDelete: 'CASCADE',
        nullable: true
    })
    instructor: InstructorEntity;
}
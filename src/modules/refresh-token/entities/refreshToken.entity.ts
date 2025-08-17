import { Column, Entity, ManyToOne, JoinColumn } from "typeorm";
import { AbstractEntity } from "@common/abstract/abstract-entity";
import { ManagementEntity } from "@src/modules/management/entities/management.entity";
import { StudentEntity } from "@src/modules/students/entities/student.entity";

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
        nullable: true
    })
    @JoinColumn({ name: 'manager_id' })
    manager: ManagementEntity;

    @ManyToOne(() => StudentEntity, (student: StudentEntity) => student.refreshTokens, {
        nullable: true
    })
    @JoinColumn({ name: 'student_id' })
    student: StudentEntity;
}
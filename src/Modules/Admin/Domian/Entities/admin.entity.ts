import { Entity, Column, PrimaryColumn, BeforeInsert, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { uuidv7 } from 'uuidv7';
import { Role } from '../../../Auth/Domain/Enums/role.enum';
import { RefreshTokenEntity } from '../../../RefreshToken/Domain/Enities/refreshToken.enitiy';

@Entity('admin')
export class AdminEntity {

    @PrimaryColumn('uuid')
    id: string;

    @BeforeInsert()
    generateId() {
        this.id = uuidv7();
    }

    @Column()
    email: string;

    @Column()
    password: string;

    @Column()
    fullName: string

    @Column('text', { nullable: true })
    reset_pass_token: string | null;

    @Column({ type: 'timestamp', nullable: true })
    reset_pass_expires: Date | null;

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updated_at: Date;

    @Column({ type: 'enum', enum: Role })
    role: Role;

    @OneToMany(() => RefreshTokenEntity, token => token.admin)
    refreshTokens: RefreshTokenEntity[]
}

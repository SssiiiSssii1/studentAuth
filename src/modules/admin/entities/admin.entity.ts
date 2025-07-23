import { Column, Entity, OneToMany } from 'typeorm'
import { AbstractEntity } from '@common/abstract/abstract-entity'
import { Role } from '@modules/auth/role.enum'
import { RefreshTokenEntity } from '@modules/refresh-token/entities/refreshToken.enitiy'

@Entity('admin')
export class AdminEntity extends AbstractEntity {
    @Column({ unique: true })
    email: string

    @Column()
    password: string

    @Column()
    fullName: string

    @Column('text', { nullable: true })
    reset_pass_token: string | null

    @Column({ type: 'timestamptz', nullable: true })
    reset_pass_expires: Date | null

    @Column({ type: 'enum', enum: Role })
    role: Role

    @OneToMany(() => RefreshTokenEntity, (token: RefreshTokenEntity) => token.admin)
    refreshTokens: RefreshTokenEntity[]
}

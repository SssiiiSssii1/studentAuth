import { Optional } from '@nestjs/common'
import { AbstractEntity } from '@src/common/abstract/abstract-entity'
import { Role } from '@src/common/enums/role.enum'
import { RefreshTokenEntity } from '@src/modules/refresh-token/entities/refreshToken.entity'
import { Column, Entity, OneToMany } from 'typeorm'

@Entity('management')
export class ManagementEntity extends AbstractEntity {
    @Column({ type: 'varchar', length: 255, nullable: false })
    name: string

    @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
    email: string

    @Column()
    password: string

    @Column({ type: 'text', nullable: true })
    @Optional()
    bio?: string | null

    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    instagram_url?: string | null

    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    facebook_url?: string | null

    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    twitter_url?: string | null

    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    dribbble_url?: string | null

    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    behance_url?: string | null

    @Column({ type: 'varchar', length: 255, nullable: true })
    @Optional()
    artstation_url?: string | null

    @Column({ type: 'boolean', default: false })
    isActive: boolean

    @Column('text', { nullable: true })
    reset_pass_token: string | null

    @Column({ type: 'timestamptz', nullable: true })
    reset_pass_expires: Date | null

    @Column('text', { nullable: true })
    accept_invite_token: string | null

    @Column({ type: 'timestamptz', nullable: true })
    accept_invite_expires: Date | null

    @Column({ type: 'enum', enum: Role })
    role: Role

    @OneToMany(() => RefreshTokenEntity, token => token.manager)
    refreshTokens: RefreshTokenEntity[]
}

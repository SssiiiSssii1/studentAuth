import { Injectable, NotFoundException } from '@nestjs/common'
import { DataSource, MoreThan } from 'typeorm'
import { AbstractRepository } from '@common/abstract/abstract-repository'
import { RefreshTokenEntity } from '../entities/refreshToken.enitiy'
import { AdminEntity } from '@modules/admin/entities/admin.entity'
import { InstructorEntity } from '@src/modules/instructors/entities/instructor.entity'

@Injectable()
export class RefreshTokenRepo extends AbstractRepository<RefreshTokenEntity> {
    constructor(dataSource: DataSource) {
        super(RefreshTokenEntity, dataSource.manager)
    }

    async createRefreshToken(token: string, expires: Date, admin: AdminEntity): Promise<RefreshTokenEntity> {
        const refreshToken = this.create({
            token,
            expires_at: expires,
            admin,
        })
        return await this.save(refreshToken)
    }

    async createInstructorRefreshToken(token: string, expires: Date, instructor: InstructorEntity): Promise<RefreshTokenEntity> {
        const refreshToken = this.create({
            token,
            expires_at: expires,
            instructor,
        })
        return await this.save(refreshToken)
    }

    async findByToken(token: string): Promise<RefreshTokenEntity | null> {
    return await this.findOne({
            where: {
                token,
                is_revoked: false,
                expires_at: MoreThan(new Date()),
            },
            relations: ['admin', 'instructor'],
        })
    }

    async revokeToken(token: string): Promise<void> {
        const existing = await this.findOneBy({ token });

        if (!existing) {
            throw new NotFoundException('Refresh token not found or invalid');
        }

        await this.update({ token }, { is_revoked: true });
    }
}

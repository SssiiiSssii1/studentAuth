import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { RefreshTokenEntity } from '../../Domain/Enities/refreshToken.enitiy';
import { AbstractRepository } from '../../../../common/abstract/abstract-repository';
import { AdminEntity } from '../../../Admin/Domian/Entities/admin.entity';

@Injectable()
export class RefreshTokenRepo extends AbstractRepository<RefreshTokenEntity> {
    constructor(
        @InjectRepository(RefreshTokenEntity) private refreshTokenRepository: Repository<RefreshTokenEntity>
    ) {
        super(refreshTokenRepository.target, refreshTokenRepository.manager, refreshTokenRepository.queryRunner);
    }

    async createRefreshToken(token: string, expiresAt: Date, admin: AdminEntity): Promise<RefreshTokenEntity> {
        const refreshToken = this.create({
            token,
            expires_at: expiresAt,
            is_revoked: false,
            admin,
        });
        return await this.save(refreshToken);
    }

    async findByToken(token: string): Promise<RefreshTokenEntity | null> {
        const result = await this.findOne({
            where: {
                token,
                is_revoked: false,
                expires_at: MoreThan(new Date()),
            },
            relations: ['admin'],
        });
        return result || null;
    }

    async revokeToken(token: string): Promise<void> {
        const existing = await this.findOneBy({ token });

        if (!existing) {
            throw new NotFoundException('Refresh token not found or invalid');
        }

        await this.update({ token }, { is_revoked: true });
    }
}

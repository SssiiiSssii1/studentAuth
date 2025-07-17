import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { RefreshTokenEntity } from '../../Domain/Enities/refreshToken.enitiy';
import { IRefreshToken } from '../../Domain/Interfaces/refreshToken.interface';
import { IRefreshTokenRepo } from '../../Domain/Interfaces/refreshTokenRepo.interface';
import { AdminEntity } from '../../../Admin/Domian/Entities/admin.entity';

@Injectable()
export class RefreshTokenRepo implements IRefreshTokenRepo {
    constructor(
        @InjectRepository(RefreshTokenEntity) private readonly repo: Repository<RefreshTokenEntity>) { }

    async save(token: IRefreshToken): Promise<IRefreshToken> {
        const newToken = this.repo.create({
            id: token.id,
            token: token.token,
            expires_at: token.expires_at,
            is_revoked: token.is_revoked ?? false,
            admin: token.admin as AdminEntity,
        });
        const saved = await this.repo.save(newToken);
        return saved;
    }

    async findByToken(token: string): Promise<IRefreshToken | null> {
        const result = await this.repo.findOne({
            where: {
                token,
                is_revoked: false,
                expires_at: MoreThan(new Date()),
            },
            relations: ['admin'],
        });
        return result || null;
    }

    async revoke(token: string): Promise<void> {
        const existing = await this.repo.findOneBy({ token });

        if (!existing) {
            throw new NotFoundException('Refresh token not found or invalid');
        }
        await this.repo.update({ token }, { is_revoked: true });
    }
}

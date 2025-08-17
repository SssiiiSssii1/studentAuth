import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, MoreThan, Repository } from 'typeorm';
import { RefreshTokenEntity } from '../entities/refreshToken.entity';
import { AbstractRepository } from '@common/abstract/abstract-repository';
import { ManagementEntity } from '@modules/management/entities/management.entity';
import { StudentEntity } from '@modules/students/entities/student.entity';

@Injectable()
export class RefreshTokenRepo extends AbstractRepository<RefreshTokenEntity> {
    protected readonly repository: Repository<RefreshTokenEntity>;

    constructor(private readonly dataSource: DataSource) {
        super(RefreshTokenEntity, dataSource.manager);
        this.repository = this.dataSource.getRepository(RefreshTokenEntity);
    }

    async createRefreshToken(token: string, expires: Date, user: ManagementEntity | StudentEntity): Promise<RefreshTokenEntity> {
        const refreshToken = this.repository.create({
            token,
            expires_at: expires,
            user_id: user.id,
            user_type: 'role' in user && user.role ? user.role : 'student'
        });

        // Set the appropriate relation based on user type
        if ('role' in user && user.role) {
            // ManagementEntity
            refreshToken.manager = user as ManagementEntity;
        } else {
            // StudentEntity
            refreshToken.student = user as StudentEntity;
        }

        return await this.repository.save(refreshToken);
    }

    async findByToken(token: string): Promise<RefreshTokenEntity | null> {
        return await this.repository.findOne({
            where: {
                token,
                is_revoked: false,
                expires_at: MoreThan(new Date())
            },
            relations: ['manager', 'student']
        });
    }

    async revokeToken(token: string): Promise<void> {
        const existing = await this.findOneBy({ token });

        if (!existing) {
            throw new NotFoundException('Refresh token not found or invalid');
        }

        await this.update({ token }, { is_revoked: true });
    }
}
import { Injectable } from '@nestjs/common';
import { DataSource, MoreThan, Repository } from 'typeorm';
import { ManagementEntity } from '../entities/management.entity';
import { AbstractRepository } from '@common/abstract/abstract-repository';
import { Role } from '@src/common';

@Injectable()
export class ManagementRepository extends AbstractRepository<ManagementEntity> {
    protected readonly repository: Repository<ManagementEntity>;

    constructor(private readonly dataSource: DataSource) {
        super(ManagementEntity, dataSource.manager);
        this.repository = this.dataSource.getRepository(ManagementEntity);
    }

    async findAllAdmins(): Promise<ManagementEntity[]> {
        return this.repository.find({ where: { role: Role.ADMIN } });
    }

    async findAllInstructors(): Promise<ManagementEntity[]> {
        return this.repository.find({ where: { role: Role.INSTRUCTOR } });
    }

    async findByEmail(email: string): Promise<ManagementEntity | null> {
        return this.repository.findOne({ where: { email } });
    }

    async findByResetPassToken(token: string): Promise<ManagementEntity | null> {
        return this.repository.findOne({
            where: {
                reset_pass_token: token,
                reset_pass_expires: MoreThan(new Date())
            }
        });
    }

    async findByAcceptInviteToken(token: string): Promise<ManagementEntity | null> {
        return this.repository.findOne({
            where: {
                accept_invite_token: token,
                accept_invite_expires: MoreThan(new Date())
            }
        });
    }
}
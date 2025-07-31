import { Injectable } from '@nestjs/common';
import { AbstractService } from '@common/abstract/abstract.service';
import { ManagementEntity } from '../entities/management.entity';
import { ManagementRepository } from '../repositories/management.repository';

@Injectable()
export class ManagementService extends AbstractService<ManagementEntity> {
    private readonly managementRepo: ManagementRepository;

    constructor(repository: ManagementRepository) {
        super(repository);
        this.managementRepo = repository;
    }

    async findByEmail(email: string): Promise<ManagementEntity | null> {
        return this.managementRepo.findByEmail(email);
    }

    async findById(id: string): Promise<ManagementEntity | null> {
        return this.findOneBy({ id });
    }

    async findAdmins() {
        return this.managementRepo.findAllAdmins();
    }

    async findInstructors() {
        return this.managementRepo.findAllInstructors();
    }

    async findByResetPassToken(token: string): Promise<ManagementEntity | null> {
        return this.managementRepo.findByResetPassToken(token);
    }

    async findByAcceptInviteToken(token: string): Promise<ManagementEntity | null> {
        return this.managementRepo.findByAcceptInviteToken(token);
    }

    async create(data: Partial<ManagementEntity>): Promise<ManagementEntity> {
        return this.managementRepo.create(data);
    }

    async save(data: Partial<ManagementEntity>): Promise<ManagementEntity> {
        return this.managementRepo.save(data);
    }


}
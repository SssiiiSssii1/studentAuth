import { AbstractService } from '@common/abstract/abstract.service'
import { Injectable } from '@nestjs/common'
import { MoreThan } from 'typeorm'
import { ManagementEntity } from '../entities/management.entity'
import { ManagementRepository } from '../repositories/management.repository'

@Injectable()
export class ManagementService extends AbstractService<ManagementEntity> {
    private readonly managementRepository: ManagementRepository

    constructor(repository: ManagementRepository) {
        super(repository)
        this.managementRepository = repository
    }

    async findByResetPassToken(token: string): Promise<ManagementEntity | null> {
        return this.managementRepository.findOneBy({
            reset_pass_token: token,
            reset_pass_expires: MoreThan(new Date()),
        })
    }

    async findByAcceptInviteToken(token: string): Promise<ManagementEntity | null> {
        return this.managementRepository.findOneBy({
            accept_invite_token: token,
            accept_invite_expires: MoreThan(new Date()),
        })
    }
}

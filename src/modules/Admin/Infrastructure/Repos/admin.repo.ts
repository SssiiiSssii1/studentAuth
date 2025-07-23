import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../../common/abstract/abstract-repository'
import { AdminEntity } from '../../Domian/Entities/admin.entity'

@Injectable()
export class AdminRepo extends AbstractRepository<AdminEntity> {
    constructor(dataSource: DataSource) {
        super(AdminEntity, dataSource.manager)
    }

    async findByEmail(email: string): Promise<AdminEntity | null> {
        const admin = await this.findOneBy({ email })
        return admin || null
    }

    async findByResetToken(token: string): Promise<AdminEntity | null> {
        const admin = await this.findOneBy({ reset_pass_token: token })
        return admin || null
    }
}

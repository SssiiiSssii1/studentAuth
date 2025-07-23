import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '@common/abstract/abstract-repository'
import { AdminEntity } from '../entities/admin.entity'

@Injectable()
export class AdminRepo extends AbstractRepository<AdminEntity> {
    constructor(dataSource: DataSource) {
        super(AdminEntity, dataSource.manager)
    }
}

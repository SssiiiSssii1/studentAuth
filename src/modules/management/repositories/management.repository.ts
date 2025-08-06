import { AbstractRepository } from '@common/abstract/abstract-repository'
import { Injectable } from '@nestjs/common'
import { DataSource, Repository } from 'typeorm'
import { ManagementEntity } from '../entities/management.entity'

@Injectable()
export class ManagementRepository extends AbstractRepository<ManagementEntity> {
    protected readonly repository: Repository<ManagementEntity>

    constructor(private readonly dataSource: DataSource) {
        super(ManagementEntity, dataSource.manager)
        this.repository = this.dataSource.getRepository(ManagementEntity)
    }
}

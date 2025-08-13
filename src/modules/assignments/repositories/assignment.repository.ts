import { Injectable } from '@nestjs/common'
import { AbstractRepository } from '@src/common'
import { DataSource } from 'typeorm'
import { AssignmentEntity } from '../entities/assignment.entity'

@Injectable()
export class AssignmentRepository extends AbstractRepository<AssignmentEntity> {
    constructor(private dataSource: DataSource) {
        super(AssignmentEntity, dataSource.createEntityManager())
    }
}

import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity'

@Injectable()
export class AssignmentSubmissionRepository extends AbstractRepository<AssignmentSubmissionEntity> {
    constructor(private dataSource: DataSource) {
        super(AssignmentSubmissionEntity, dataSource.createEntityManager())
    }
}

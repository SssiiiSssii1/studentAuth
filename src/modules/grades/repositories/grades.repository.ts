import { Injectable } from '@nestjs/common'
import { AbstractRepository } from '@src/common'
import { DataSource } from 'typeorm'
import { GradesEntity } from '../entities/grades.entity'

@Injectable()
export class GradesRepository extends AbstractRepository<GradesEntity> {
    constructor(private dataSource: DataSource) {
        super(GradesEntity, dataSource.createEntityManager())
    }
}

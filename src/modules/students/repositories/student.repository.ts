import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { StudentEntity } from '../entities/student.entity'

@Injectable()
export class StudentRepository extends AbstractRepository<StudentEntity> {
    constructor(private dataSource: DataSource) {
        super(StudentEntity, dataSource.createEntityManager())
    }
} 
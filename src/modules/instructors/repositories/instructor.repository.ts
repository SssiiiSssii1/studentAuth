import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { InstructorEntity } from '../entities/instructor.entity'

@Injectable()
export class InstructorRepository extends AbstractRepository<InstructorEntity> {
  constructor(private dataSource: DataSource) {
    super(InstructorEntity, dataSource.createEntityManager())
  }
}

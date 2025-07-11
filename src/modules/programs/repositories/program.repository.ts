import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { ProgramEntity } from '../entities/program.entity'

@Injectable()
export class ProgramRepository extends AbstractRepository<ProgramEntity> {
  constructor(private dataSource: DataSource) {
    super(ProgramEntity, dataSource.createEntityManager())
  }
}

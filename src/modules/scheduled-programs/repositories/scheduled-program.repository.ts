import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'

@Injectable()
export class ScheduledProgramRepository extends AbstractRepository<ScheduledProgramEntity> {
  constructor(private dataSource: DataSource) {
    super(ScheduledProgramEntity, dataSource.createEntityManager())
  }
}

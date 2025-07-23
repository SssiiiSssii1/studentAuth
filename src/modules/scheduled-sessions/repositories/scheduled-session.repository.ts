import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { ScheduledSessionEntity } from '../entities/scheduled-session.entity'

@Injectable()
export class ScheduledSessionRepository extends AbstractRepository<ScheduledSessionEntity> {
  constructor(private dataSource: DataSource) {
    super(ScheduledSessionEntity, dataSource.createEntityManager())
  }
}

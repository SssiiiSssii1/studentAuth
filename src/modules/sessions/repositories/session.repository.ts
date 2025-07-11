import { AbstractRepository } from '@common/abstract'
import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { SessionEntity } from '../entities/session.entity'

@Injectable()
export class SessionRepository extends AbstractRepository<SessionEntity> {
  constructor(private dataSource: DataSource) {
    super(SessionEntity, dataSource.createEntityManager())
  }
}

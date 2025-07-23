import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { SessionMaterialEntity } from '../entities/session-material.entity'

@Injectable()
export class SessionMaterialRepository extends AbstractRepository<SessionMaterialEntity> {
  constructor(private dataSource: DataSource) {
    super(SessionMaterialEntity, dataSource.createEntityManager())
  }
}

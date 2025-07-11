import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { AnnouncementEntity } from '../entities/announcement.entity'

@Injectable()
export class AnnouncementRepository extends AbstractRepository<AnnouncementEntity> {
  constructor(private dataSource: DataSource) {
    super(AnnouncementEntity, dataSource.createEntityManager())
  }
}

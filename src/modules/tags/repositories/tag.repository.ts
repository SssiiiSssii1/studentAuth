import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { TagEntity } from '../entities/tag.entity'

@Injectable()
export class TagRepository extends AbstractRepository<TagEntity> {
  constructor(private dataSource: DataSource) {
    super(TagEntity, dataSource.createEntityManager())
  }
}

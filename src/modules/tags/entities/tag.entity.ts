import { Column, Entity } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'

@Entity('tags')
export class TagEntity extends AbstractEntity {
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string
}

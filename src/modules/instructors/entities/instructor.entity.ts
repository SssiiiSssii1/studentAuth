import { Column, Entity } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'

@Entity('instructors')
export class InstructorEntity extends AbstractEntity {
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string

  @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
  email: string

  @Column({ type: 'text', nullable: true })
  bio: string
}

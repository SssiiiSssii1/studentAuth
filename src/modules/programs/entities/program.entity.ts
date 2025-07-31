import { AbstractEntity } from '@common/abstract'
import { ProgramLevel, ProgramStatus } from '@common/enums'
import { KubbSafe } from '@common/smart-docs'
import { SessionEntity } from '@modules/sessions/entities/session.entity'
import { TagEntity } from '@modules/tags/entities/tag.entity'

import { Column, Entity, JoinTable, ManyToMany, OneToMany } from 'typeorm'

@Entity('programs')
@KubbSafe()
export class ProgramEntity extends AbstractEntity {
  @Column({ type: 'varchar', length: 255, nullable: false })
  title: string

  @Column({ type: 'text', nullable: true })
  description: string

  @Column({ type: 'text', nullable: true })
  what_course_about: string

  @Column({ type: 'varchar', length: 255, nullable: true })
  software: string

  @Column({
    type: 'enum',
    enum: ProgramLevel,
    nullable: true,
  })
  level: ProgramLevel

  @Column({ type: 'varchar', length: 500, nullable: true })
  course_card_photo: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  course_details_gif: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  preview_video: string

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  price: number

  @Column({
    type: 'enum',
    enum: ProgramStatus,
    default: ProgramStatus.INCOMPLETE,
  })
  status: ProgramStatus

  @ManyToMany(() => TagEntity)
  @JoinTable({
    name: 'program_tags',
    joinColumn: { name: 'program_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' },
  })
  tags: TagEntity[]

  @OneToMany(() => SessionEntity, session => session.program)
  sessions: SessionEntity[]
}

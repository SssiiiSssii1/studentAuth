import { AbstractEntity } from '@common/abstract'
import { FrontendOptimized } from '@common/smart-docs'
import { ProgramEntity } from '@modules/programs/entities/program.entity'
import { SessionMaterialEntity } from '@modules/session-materials/entities/session-material.entity'
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  RelationId,
} from 'typeorm'

@Entity('sessions')
@FrontendOptimized({ maxNestingDepth: 2, excludeHeavyRelations: ['program.sessions'] })
export class SessionEntity extends AbstractEntity {
  @Column({ type: 'int', nullable: false })
  session_number: number

  @Column({ type: 'varchar', length: 255, nullable: false })
  title: string

  @Column({ type: 'text', nullable: true })
  description: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnail: string

  @ManyToOne(() => ProgramEntity)
  @JoinColumn({ name: 'program_id' })
  program: ProgramEntity

  @RelationId((session: SessionEntity) => session.program)
  program_id: string

  @OneToOne(
    () => SessionMaterialEntity,
    sessionMaterial => sessionMaterial.session,
  )
  session_material: SessionMaterialEntity
}

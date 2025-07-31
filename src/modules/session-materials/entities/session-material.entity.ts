import { AbstractEntity } from '@common/abstract'
import { SessionEntity } from '@modules/sessions/entities/session.entity'
import { Column, Entity, JoinColumn, OneToOne, RelationId } from 'typeorm'

export interface VideoItem {
  title: string
  video_url: string
}

export interface LinkItem {
  title: string
  link_url: string
}

export interface FileItem {
  title: string
  file_url: string
}

@Entity('session_materials')
export class SessionMaterialEntity extends AbstractEntity {
  @Column({ type: 'jsonb', nullable: true })
  files: FileItem[]

  @Column({ type: 'jsonb', nullable: true })
  videos: VideoItem[]

  @Column({ type: 'jsonb', nullable: true })
  links: LinkItem[]

  @OneToOne(() => SessionEntity, session => session.session_material)
  @JoinColumn({ name: 'session_id' })
  session: SessionEntity

  @RelationId((material: SessionMaterialEntity) => material.session)
  session_id: string
}

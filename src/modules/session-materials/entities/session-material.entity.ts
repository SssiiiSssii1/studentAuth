import { AbstractEntity } from '@common/abstract'
import { SessionEntity } from '@modules/sessions/entities/session.entity'
import { ApiProperty } from '@nestjs/swagger'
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
  @ApiProperty({
    example: [
      {
        title: 'Character Model',
        file_url: 'https://example.com/materials/file1.blend',
      },
      {
        title: 'Texture Pack',
        file_url: 'https://example.com/materials/file2.zip',
      },
    ],
    description: 'Array of file items with titles and URLs',
    required: false,
  })
  @Column({ type: 'jsonb', nullable: true })
  files: FileItem[]

  @ApiProperty({
    example: [
      {
        title: 'Introduction Video',
        video_url: 'https://youtube.com/watch?v=intro',
      },
      {
        title: 'Advanced Techniques',
        video_url: 'https://youtube.com/watch?v=advanced',
      },
    ],
    description: 'Array of video items with titles and URLs',
    required: false,
  })
  @Column({ type: 'jsonb', nullable: true })
  videos: VideoItem[]

  @ApiProperty({
    example: [
      { title: 'Blender Documentation', link_url: 'https://docs.blender.org' },
      {
        title: 'Tutorial Resources',
        link_url: 'https://blender.org/tutorials',
      },
    ],
    description: 'Array of link items with titles and URLs',
    required: false,
  })
  @Column({ type: 'jsonb', nullable: true })
  links: LinkItem[]

  @ApiProperty({
    type: () => SessionEntity,
    description: 'The session this material belongs to',
  })
  @OneToOne(() => SessionEntity, session => session.session_material)
  @JoinColumn({ name: 'session_id' })
  session: SessionEntity

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the session this material belongs to',
  })
  @RelationId((material: SessionMaterialEntity) => material.session)
  session_id: string
}

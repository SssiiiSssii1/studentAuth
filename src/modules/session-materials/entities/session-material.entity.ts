import { ApiProperty } from '@nestjs/swagger'
import { Column, Entity, JoinColumn, ManyToOne, RelationId } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'
import { SessionMaterialType } from '../../../common/enums/session-material-type.enum'
import { SessionEntity } from '../../sessions/entities/session.entity'

export interface VideoItem {
  title: string
  video_url: string
}

export interface LinkItem {
  title: string
  link_url: string
}

@Entity('session_materials')
export class SessionMaterialEntity extends AbstractEntity {
  @ApiProperty({
    example: SessionMaterialType.FILE,
    description: 'Type of the session material',
    enum: SessionMaterialType,
  })
  @Column({
    type: 'enum',
    enum: SessionMaterialType,
    nullable: false,
  })
  type: SessionMaterialType

  @ApiProperty({
    example: 'Blender Character Model',
    description: 'Title of the session material',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  title: string

  @ApiProperty({
    example: [
      'https://example.com/materials/file1.blend',
      'https://example.com/materials/file2.obj',
    ],
    description: 'Array of file paths for uploaded files (when type is FILE)',
    required: false,
  })
  @Column({ type: 'jsonb', nullable: true })
  file_paths: string[]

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
    description:
      'Array of video items with titles and URLs (when type is VIDEO)',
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
    description: 'Array of link items with titles and URLs (when type is LINK)',
    required: false,
  })
  @Column({ type: 'jsonb', nullable: true })
  links: LinkItem[]

  @ApiProperty({
    example: 'https://youtube.com/watch?v=example',
    description: 'Single video URL (legacy field - use videos array instead)',
    required: false,
    maxLength: 500,
    deprecated: true,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  video_url: string

  @ApiProperty({
    example: 'https://blender.org/tutorials',
    description:
      'Single external link (legacy field - use links array instead)',
    required: false,
    maxLength: 500,
    deprecated: true,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  external_link: string

  @ApiProperty({
    example: 'https://example.com/materials/character-model.blend',
    description:
      'Single file path (legacy field - use file_paths array instead)',
    required: false,
    maxLength: 500,
    deprecated: true,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  file_path: string

  @ApiProperty({
    type: () => SessionEntity,
    description: 'The session this material belongs to',
  })
  @ManyToOne(() => SessionEntity)
  @JoinColumn({ name: 'session_id' })
  session: SessionEntity

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the session this material belongs to',
  })
  @RelationId((material: SessionMaterialEntity) => material.session)
  session_id: string
}

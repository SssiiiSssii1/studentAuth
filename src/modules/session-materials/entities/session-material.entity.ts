import { ApiProperty } from '@nestjs/swagger'
import { Column, Entity, JoinColumn, ManyToOne, RelationId } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'
import { SessionMaterialType } from '../../../common/enums/session-material-type.enum'
import { SessionEntity } from '../../sessions/entities/session.entity'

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
    example: 'https://example.com/materials/character-model.blend',
    description: 'Path to the uploaded file (when type is FILE)',
    required: false,
    maxLength: 500,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  file_path: string

  @ApiProperty({
    example: 'https://youtube.com/watch?v=example',
    description: 'URL to video content (when type is VIDEO)',
    required: false,
    maxLength: 500,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  video_url: string

  @ApiProperty({
    example: 'https://blender.org/tutorials',
    description: 'External link to resources (when type is LINK)',
    required: false,
    maxLength: 500,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  external_link: string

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

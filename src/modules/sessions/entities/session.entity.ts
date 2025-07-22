import { AbstractEntity } from '@common/abstract'
import { ProgramEntity } from '@modules/programs/entities/program.entity'
import { SessionMaterialEntity } from '@modules/session-materials/entities/session-material.entity'
import { ApiProperty } from '@nestjs/swagger'
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  RelationId,
} from 'typeorm'

@Entity('sessions')
export class SessionEntity extends AbstractEntity {
  @ApiProperty({
    example: 1,
    description: 'Sequential number of the session within the program',
  })
  @Column({ type: 'int', nullable: false })
  session_number: number

  @ApiProperty({
    example: 'Introduction to Blender Interface',
    description: 'Title of the session',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  title: string

  @ApiProperty({
    example: 'Learn the basics of Blender interface and navigation tools.',
    description: 'Detailed description of the session content',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  description: string

  @ApiProperty({
    example: 'https://example.com/session-thumbnail.jpg',
    description: 'URL to the session thumbnail image',
    required: false,
    maxLength: 500,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  thumbnail: string

  @ApiProperty({
    type: () => ProgramEntity,
    description: 'The program this session belongs to',
  })
  @ManyToOne(() => ProgramEntity)
  @JoinColumn({ name: 'program_id' })
  program: ProgramEntity

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the program this session belongs to',
  })
  @RelationId((session: SessionEntity) => session.program)
  program_id: string

  @ApiProperty({
    type: () => SessionMaterialEntity,
    description: 'Session material associated with this session',
  })
  @OneToOne(
    () => SessionMaterialEntity,
    sessionMaterial => sessionMaterial.session,
  )
  session_material: SessionMaterialEntity
}

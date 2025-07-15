import { AbstractEntity } from '@common/abstract'
import { ProgramLevel, ProgramStatus } from '@common/enums'
import { TagEntity } from '@modules/tags/entities/tag.entity'
import { ApiProperty } from '@nestjs/swagger'
import { Column, Entity, JoinTable, ManyToMany } from 'typeorm'

@Entity('programs')
export class ProgramEntity extends AbstractEntity {
  @ApiProperty({
    example: 'Advanced 3D Animation Course',
    description: 'Title of the program',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  title: string

  @ApiProperty({
    example: 'Learn professional 3D animation techniques using industry-standard software.',
    description: 'Detailed description of the program',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  description: string

  @ApiProperty({
    example: 'Blender',
    description: 'Software used in the program',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  software: string

  @ApiProperty({
    example: ProgramLevel.ADVANCED,
    description: 'Difficulty level of the program',
    enum: ProgramLevel,
  })
  @Column({
    type: 'enum',
    enum: ProgramLevel,
    nullable: false,
  })
  level: ProgramLevel

  @ApiProperty({
    example: 'https://example.com/course-card.jpg',
    description: 'URL to the course card photo',
    required: false,
    maxLength: 500,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  course_card_photo: string

  @ApiProperty({
    example: 'https://example.com/course-details.gif',
    description: 'URL to the course details GIF',
    required: false,
    maxLength: 500,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  course_details_gif: string

  @ApiProperty({
    example: 'https://example.com/preview-video.mp4',
    description: 'URL to the preview video',
    required: false,
    maxLength: 500,
  })
  @Column({ type: 'varchar', length: 500, nullable: true })
  preview_video: string

  @ApiProperty({
    example: 299.99,
    description: 'Price of the program in USD',
    type: 'number',
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  price: number

  @ApiProperty({
    example: ProgramStatus.DRAFT,
    description: 'Current status of the program creation process',
    enum: ProgramStatus,
  })
  @Column({ type: 'enum', enum: ProgramStatus, default: ProgramStatus.DRAFT })
  status: ProgramStatus

  @ApiProperty({
    type: () => [TagEntity],
    description: 'Tags associated with this program',
  })
  @ManyToMany(() => TagEntity)
  @JoinTable({
    name: 'program_tags',
    joinColumn: { name: 'program_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' },
  })
  tags: TagEntity[]
}

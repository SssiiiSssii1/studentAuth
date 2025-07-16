import { AbstractEntity } from '@common/abstract'
import { ProgramLevel, ProgramStatus } from '@common/enums'
import { SessionEntity } from '@modules/sessions/entities/session.entity'
import { TagEntity } from '@modules/tags/entities/tag.entity'
import { ApiProperty } from '@nestjs/swagger'
import { Column, Entity, JoinTable, ManyToMany, OneToMany } from 'typeorm'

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
    example:
      'Learn professional 3D animation techniques using industry-standard software.',
    description: 'Detailed description of the program',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  description: string

  @ApiProperty({
    example:
      'This comprehensive course covers everything from basic modeling to advanced animation techniques, perfect for aspiring 3D artists.',
    description:
      'What this course is about - detailed explanation of course content and objectives',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  what_course_about: string

  @ApiProperty({
    example: 'Blender',
    description: 'Software used in the program',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: true })
  software: string

  @ApiProperty({
    example: ProgramLevel.ADVANCED,
    description: 'Difficulty level of the program',
    enum: ProgramLevel,
  })
  @Column({
    type: 'enum',
    enum: ProgramLevel,
    nullable: true,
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
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  price: number

  @ApiProperty({
    example: ProgramStatus.INCOMPLETE,
    description: 'Current status of the program (complete/incomplete)',
    enum: ProgramStatus,
  })
  @Column({
    type: 'enum',
    enum: ProgramStatus,
    default: ProgramStatus.INCOMPLETE,
  })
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

  @ApiProperty({
    type: () => [SessionEntity],
    description: 'Sessions belonging to this program',
  })
  @OneToMany(() => SessionEntity, session => session.program)
  sessions: SessionEntity[]
}

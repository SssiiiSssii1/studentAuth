import { ApiProperty } from '@nestjs/swagger'
import { Column, Entity, Index, JoinColumn, OneToOne, RelationId } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'
import { AnnouncementVisibility } from '../../../common/enums/announcement-visibility.enum'
import { ScheduledProgramEntity } from '../../scheduled-programs/entities/scheduled-program.entity'

@Entity('announcements')
@Index(['scheduled_program'], { unique: true })
export class AnnouncementEntity extends AbstractEntity {
  @ApiProperty({
    example: 'Important Update: Course Schedule Change',
    description: 'Title of the announcement',
    maxLength: 255,
  })
  @Column({ type: 'varchar', length: 255, nullable: false })
  title: string

  @ApiProperty({
    example:
      "Important update: Tomorrow's session will start 30 minutes late due to technical maintenance.",
    description: 'The announcement message content',
  })
  @Column({ type: 'text', nullable: false })
  message: string

  @ApiProperty({
    example: AnnouncementVisibility.PUBLIC,
    description: 'Visibility level of the announcement',
    enum: AnnouncementVisibility,
  })
  @Column({
    type: 'enum',
    enum: AnnouncementVisibility,
    nullable: false,
  })
  visibility: AnnouncementVisibility

  @ApiProperty({
    example: true,
    description: 'Whether the announcement is currently active/visible',
  })
  @Column({ type: 'boolean', default: true })
  is_active: boolean

  @ApiProperty({
    type: () => ScheduledProgramEntity,
    description: 'The scheduled program this announcement belongs to',
  })
  @OneToOne(() => ScheduledProgramEntity)
  @JoinColumn({ name: 'scheduled_program_id' })
  scheduled_program: ScheduledProgramEntity

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the scheduled program this announcement belongs to',
  })
  @RelationId((announcement: AnnouncementEntity) => announcement.scheduled_program)
  scheduled_program_id: string
}

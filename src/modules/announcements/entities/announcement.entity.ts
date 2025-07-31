import { Column, Entity, Index, JoinColumn, OneToOne, RelationId } from 'typeorm'
import { AbstractEntity } from '../../../common/abstract/abstract-entity'
import { AnnouncementVisibility } from '../../../common/enums/announcement-visibility.enum'
import { ScheduledProgramEntity } from '../../scheduled-programs/entities/scheduled-program.entity'

@Entity('announcements')
@Index(['scheduled_program'], { unique: true })
export class AnnouncementEntity extends AbstractEntity {
  @Column({ type: 'varchar', length: 255, nullable: false })
  title: string

  @Column({ type: 'text', nullable: false })
  message: string

  @Column({
    type: 'enum',
    enum: AnnouncementVisibility,
    nullable: false,
  })
  visibility: AnnouncementVisibility

  @Column({ type: 'boolean', default: true })
  is_active: boolean

  @OneToOne(() => ScheduledProgramEntity)
  @JoinColumn({ name: 'scheduled_program_id' })
  scheduled_program: ScheduledProgramEntity

  @RelationId((announcement: AnnouncementEntity) => announcement.scheduled_program)
  scheduled_program_id: string
}

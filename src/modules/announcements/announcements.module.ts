import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AnnouncementEntity } from './entities/announcement.entity'
import { AnnouncementRepository } from './repositories/announcement.repository'

@Module({
  imports: [TypeOrmModule.forFeature([AnnouncementEntity])],
  providers: [AnnouncementRepository],
  exports: [AnnouncementRepository],
})
export class AnnouncementsModule { }

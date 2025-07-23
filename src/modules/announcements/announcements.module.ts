import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ScheduledProgramsModule } from '../scheduled-programs/scheduled-programs.module'
import { AnnouncementController } from './controllers/announcement.controller'
import { AnnouncementEntity } from './entities/announcement.entity'
import { AnnouncementRepository } from './repositories/announcement.repository'
import { AnnouncementService } from './services/announcement.service'

@Module({
  imports: [TypeOrmModule.forFeature([AnnouncementEntity]), ScheduledProgramsModule],
  controllers: [AnnouncementController],
  providers: [AnnouncementRepository, AnnouncementService],
  exports: [AnnouncementRepository, AnnouncementService],
})
export class AnnouncementsModule { }

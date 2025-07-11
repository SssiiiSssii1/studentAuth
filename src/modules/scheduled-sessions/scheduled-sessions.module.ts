import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ScheduledSessionEntity } from './entities/scheduled-session.entity'
import { ScheduledSessionRepository } from './repositories/scheduled-session.repository'

@Module({
  imports: [TypeOrmModule.forFeature([ScheduledSessionEntity])],
  providers: [ScheduledSessionRepository],
  exports: [ScheduledSessionRepository],
})
export class ScheduledSessionsModule { }

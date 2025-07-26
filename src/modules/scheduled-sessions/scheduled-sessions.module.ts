import { Module, forwardRef } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ScheduledProgramsModule } from '../scheduled-programs/scheduled-programs.module'
import { SessionsModule } from '../sessions/sessions.module'
import { ScheduledSessionEntity } from './entities/scheduled-session.entity'
import { ScheduledSessionRepository } from './repositories/scheduled-session.repository'
import { ScheduledSessionService } from './services/scheduled-session.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([ScheduledSessionEntity]),
    forwardRef(() => ScheduledProgramsModule),
    SessionsModule,
  ],
  controllers: [],
  providers: [ScheduledSessionRepository, ScheduledSessionService],
  exports: [ScheduledSessionRepository, ScheduledSessionService],
})
export class ScheduledSessionsModule { }

import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { InstructorsModule } from '../instructors/instructors.module'
import { ProgramsModule } from '../programs/programs.module'
import { ScheduledSessionsModule } from '../scheduled-sessions/scheduled-sessions.module'
import { SessionsModule } from '../sessions/sessions.module'
import { ScheduledProgramController } from './controllers/scheduled-program.controller'
import { ScheduledProgramEntity } from './entities/scheduled-program.entity'
import { ScheduledProgramRepository } from './repositories/scheduled-program.repository'
import { ScheduledProgramService } from './services/scheduled-program.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([ScheduledProgramEntity]),
    ProgramsModule,
    InstructorsModule,
    SessionsModule,
    ScheduledSessionsModule,
  ],
  controllers: [ScheduledProgramController],
  providers: [ScheduledProgramRepository, ScheduledProgramService],
  exports: [ScheduledProgramRepository, ScheduledProgramService],
})
export class ScheduledProgramsModule { }

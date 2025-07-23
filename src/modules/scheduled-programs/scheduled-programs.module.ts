import { Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { TypeOrmModule } from '@nestjs/typeorm'
import { InstructorsModule } from '../instructors/instructors.module'
import { ProgramsModule } from '../programs/programs.module'
import { ScheduledSessionsModule } from '../scheduled-sessions/scheduled-sessions.module'
import { SessionsModule } from '../sessions/sessions.module'
import { ScheduledProgramController } from './controllers/scheduled-program.controller'
import { ScheduledProgramEntity } from './entities/scheduled-program.entity'
import { ScheduledProgramRepository } from './repositories/scheduled-program.repository'
import { ScheduledProgramInstructorService } from './services/scheduled-program-instructor.service'
import { ScheduledProgramPricingService } from './services/scheduled-program-pricing.service'
import { ScheduledProgramStatusService } from './services/scheduled-program-status.service'
import { ScheduledProgramTransformationService } from './services/scheduled-program-transformation.service'
import { ScheduledProgramValidationService } from './services/scheduled-program-validation.service'
import { ScheduledSessionManagementService } from './services/scheduled-session-management.service'
import { ScheduledProgramService } from './services/scheduled-program.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([ScheduledProgramEntity]),
    ScheduleModule.forRoot(),
    ProgramsModule,
    InstructorsModule,
    SessionsModule,
    ScheduledSessionsModule,
  ],
  controllers: [ScheduledProgramController],
  providers: [
    ScheduledProgramRepository,
    ScheduledProgramService,
    ScheduledProgramValidationService,
    ScheduledSessionManagementService,
    ScheduledProgramPricingService,
    ScheduledProgramTransformationService,
    ScheduledProgramInstructorService,
    ScheduledProgramStatusService,
  ],
  exports: [
    ScheduledProgramRepository,
    ScheduledProgramService,
    ScheduledProgramValidationService,
    ScheduledSessionManagementService,
    ScheduledProgramPricingService,
    ScheduledProgramTransformationService,
    ScheduledProgramInstructorService,
    ScheduledProgramStatusService,
  ],
})
export class ScheduledProgramsModule { }

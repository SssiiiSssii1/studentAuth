import { Module } from '@nestjs/common'
import { AnnouncementsModule } from '../announcements/announcements.module'
import { InstructorsModule } from '../instructors/instructors.module'
import { ProgramsModule } from '../programs/programs.module'
import { ScheduledProgramsModule } from '../scheduled-programs/scheduled-programs.module'
import { ScheduledSessionsModule } from '../scheduled-sessions/scheduled-sessions.module'
import { SessionMaterialsModule } from '../session-materials/session-materials.module'
import { SessionsModule } from '../sessions/sessions.module'
import { TagsModule } from '../tags/tags.module'
import { UploadsModule } from '../uploads/uploads.module'

@Module({
  imports: [
    TagsModule,
    InstructorsModule,
    ProgramsModule,
    SessionsModule,
    SessionMaterialsModule,
    ScheduledProgramsModule,
    ScheduledSessionsModule,
    AnnouncementsModule,
    UploadsModule,
  ],
  exports: [
    TagsModule,
    InstructorsModule,
    ProgramsModule,
    SessionsModule,
    SessionMaterialsModule,
    ScheduledProgramsModule,
    ScheduledSessionsModule,
    AnnouncementsModule,
    UploadsModule,
  ],
})
export class ProgramManagementModule { }

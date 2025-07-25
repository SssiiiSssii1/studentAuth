import { AnnouncementsModule } from '@modules/announcements/announcements.module'
import { InstructorsModule } from '@modules/instructors/instructors.module'
import { ProgramsModule } from '@modules/programs/programs.module'
import { ScheduledProgramsModule } from '@modules/scheduled-programs/scheduled-programs.module'
import { ScheduledSessionsModule } from '@modules/scheduled-sessions/scheduled-sessions.module'
import { SessionMaterialsModule } from '@modules/session-materials/session-materials.module'
import { SessionsModule } from '@modules/sessions/sessions.module'
import { TagsModule } from '@modules/tags/tags.module'
import { UploadsModule } from '@modules/uploads/uploads.module'
import { Module } from '@nestjs/common'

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

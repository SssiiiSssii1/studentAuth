import { config } from 'dotenv'
import { ConfigService } from '@nestjs/config'
import { DataSource } from 'typeorm'
import { CustomConfigService } from '@common/config/config.service'
import { RefreshTokenEntity } from '@modules/refresh-token/entities/refreshToken.enitiy'
import { AdminEntity } from '@modules/admin/entities/admin.entity'
import { UploadEntity } from '@modules/uploads/entities/upload.entity'
import { TagEntity } from '@modules/tags/entities/tag.entity'
import { StudentEntity } from '@modules/students/entities/student.entity'
import { SessionMaterialEntity } from '@modules/session-materials/entities/session-material.entity'
import { SessionEntity } from '@modules/sessions/entities/session.entity'
import { ScheduledSessionEntity } from '@modules/scheduled-sessions/entities/scheduled-session.entity'
import { ScheduledProgramEntity } from '@modules/scheduled-programs/entities/scheduled-program.entity'
import { ProgramEntity } from '@modules/programs/entities/program.entity'
import { InstructorEntity } from '@modules/instructors/entities/instructor.entity'
import { GradesEntity } from '@src/modules/grades/entities/grades.entity'
import { AssignmentSubmissionEntity } from '@modules/assignment-submissions/entities/assignment-submission.entity'
import { AnnouncementEntity } from '@modules/announcements/entities/announcement.entity'
import { AssignmentEntity } from '@modules/assignments/entities/assignment.entity'

config()

const configService = new CustomConfigService(new ConfigService())

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: configService.getDbHost(),
  port: parseInt(configService.getDbPort()),
  username: configService.getDbUserName(),
  password: configService.getDbPassword(),
  database: configService.getDbName(),
  entities: [
    AdminEntity,
    RefreshTokenEntity,
    UploadEntity,
    TagEntity,
    StudentEntity,
    SessionMaterialEntity,
    SessionEntity,
    ScheduledSessionEntity,
    ScheduledProgramEntity,
    ProgramEntity,
    InstructorEntity,
    GradesEntity,
    AssignmentSubmissionEntity,
    AnnouncementEntity,
    AssignmentEntity,
  ],
  migrations: ['src/migrations/*.ts'],
  synchronize: configService.getNodeEnv() === 'development',
})

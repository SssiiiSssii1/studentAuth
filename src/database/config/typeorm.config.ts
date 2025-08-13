import { CustomConfigService } from '@common/config/config.service'
import { ConfigService } from '@nestjs/config'
import { config } from 'dotenv'
import { DataSource } from 'typeorm'
import { AnnouncementEntity } from '@modules/announcements/entities/announcement.entity'
import { AssignmentEntity } from '@modules/assignments/entities/assignment.entity'
import { AssignmentSubmissionEntity } from '@modules/assignment-submissions/entities/assignment-submission.entity'
import { GradesEntity } from '@modules/grades/entities/grades.entity'
import { ManagementEntity } from '@modules/management/entities/management.entity'
import { ProgramEntity } from '@modules/programs/entities/program.entity'
import { RefreshTokenEntity } from '@modules/refresh-token/entities/refreshToken.entity'
import { ScheduledProgramEntity } from '@modules/scheduled-programs/entities/scheduled-program.entity'
import { ScheduledSessionEntity } from '@modules/scheduled-sessions/entities/scheduled-session.entity'
import { SessionEntity } from '@modules/sessions/entities/session.entity'
import { SessionMaterialEntity } from '@modules/session-materials/entities/session-material.entity'
import { StudentEntity } from '@modules/students/entities/student.entity'
import { TagEntity } from '@modules/tags/entities/tag.entity'
import { UploadEntity } from '@modules/uploads/entities/upload.entity'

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
    AnnouncementEntity,
    AssignmentEntity,
    AssignmentSubmissionEntity,
    GradesEntity,
    ManagementEntity,
    ProgramEntity,
    RefreshTokenEntity,
    ScheduledProgramEntity,
    ScheduledSessionEntity,
    SessionEntity,
    SessionMaterialEntity,
    StudentEntity,
    TagEntity,
    UploadEntity,
  ],
  migrations: ['src/migrations/*.ts'],
  synchronize: configService.getNodeEnv() === 'development',
})

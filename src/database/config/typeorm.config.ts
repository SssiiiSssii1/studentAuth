import { CustomConfigService } from '@common/config/config.service'
import { ConfigService } from '@nestjs/config'
import { ManagementEntity } from '@src/modules/management/entities/management.entity'
import { RefreshTokenEntity } from '@src/modules/refresh-token/entities/refreshToken.entity'
import { ProgramEntity } from '@src/modules/programs/entities/program.entity'
import { SessionEntity } from '@src/modules/sessions/entities/session.entity'
import { TagEntity } from '@src/modules/tags/entities/tag.entity'
import { UploadEntity } from '@src/modules/uploads/entities/upload.entity'
import { AnnouncementEntity } from '@src/modules/announcements/entities/announcement.entity'
import { SessionMaterialEntity } from '@src/modules/session-materials/entities/session-material.entity'
import { ScheduledProgramEntity } from '@src/modules/scheduled-programs/entities/scheduled-program.entity'
import { ScheduledSessionEntity } from '@src/modules/scheduled-sessions/entities/scheduled-session.entity'
import { config } from 'dotenv'
import { DataSource } from 'typeorm'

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
    ManagementEntity,
    RefreshTokenEntity,
    ProgramEntity,
    SessionEntity,
    TagEntity,
    UploadEntity,
    AnnouncementEntity,
    SessionMaterialEntity,
    ScheduledProgramEntity,
    ScheduledSessionEntity,
  ],
  migrations: ['src/migrations/*.ts'],
  synchronize: configService.getNodeEnv() === 'development',
})

import { config } from 'dotenv'
import { ConfigService } from '@nestjs/config'
import { DataSource } from 'typeorm'
import { CustomConfigService } from '@common/config/config.service'
import { RefreshTokenEntity } from '@modules/refresh-token/entities/refreshToken.enitiy'
import { AdminEntity } from '@modules/admin/entities/admin.entity'
import { ManagementEntity } from '@src/modules/management/entities/management.entity'

config()

const configService = new CustomConfigService(new ConfigService())

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: configService.getDbHost(),
  port: parseInt(configService.getDbPort()),
  username: configService.getDbUserName(),
  password: configService.getDbPassword(),
  database: configService.getDbName(),
  entities: [AdminEntity, RefreshTokenEntity , ManagementEntity],
  migrations: ['src/migrations/*.ts'],
  synchronize: configService.getNodeEnv() === 'development',
})

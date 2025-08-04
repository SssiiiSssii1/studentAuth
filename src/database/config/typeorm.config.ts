import { CustomConfigService } from '@common/config/config.service'
import { ConfigService } from '@nestjs/config'
import { ManagementEntity } from '@src/modules/management/entities/management.entity'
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
  entities: [ManagementEntity],
  migrations: ['src/migrations/*.ts'],
  synchronize: configService.getNodeEnv() === 'development',
})

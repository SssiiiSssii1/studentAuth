import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '../common/config/config.module';
import { CustomConfigService } from '../common/config/config.service';
import { DatabaseService } from './db.service';
import { CacheInvalidationSubscriber } from '../common/subscribers/cache-invalidation.subscriber';
import { CacheTaskQueueService } from '../common/services/cache/task-queue.service';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [CustomConfigService],
      useFactory: (configService: CustomConfigService) => {
        const isDev = configService.isDev();
        return {
          type: configService.getDbType() as any,
          host: configService.getDbHost(),
          port: Number(configService.getDbPort()),
          username: configService.getDbUserName(),
          password: configService.getDbPassword(),
          database: configService.getDbName(),
          synchronize: configService.getDbSync(),
          autoLoadEntities: true,
          uuidExtension: 'pgcrypto',
          subscribers: [CacheInvalidationSubscriber],
          extra: {
            max: 50,                    // Maximum connections
            min: 10,                    // Minimum connections  
            acquireTimeoutMillis: 30000, // 30s timeout
            idleTimeoutMillis: 30000,   // Close idle after 30s 
            connectionTimeoutMillis: 20000, // 20s connection timeout
          },
          ...(isDev ? { ssl: false } : { ssl: { rejectUnauthorized: false } }),
        };
      },
    }),
  ],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule implements OnModuleInit {
  constructor(private readonly taskQueueService: CacheTaskQueueService) { }

  onModuleInit(): void {
    CacheInvalidationSubscriber.setTaskQueueService(this.taskQueueService)
  }
}

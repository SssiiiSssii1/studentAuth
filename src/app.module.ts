import { GlobalCacheModule } from '@common/cache'
import { ConfigModule, CustomConfigService } from '@common/config'
import { GlobalExceptionFilter } from '@common/filters'
import { CustomCacheInterceptor } from '@common/interceptors'
import { DiscordNotificationService, RedisModule } from '@common/services'
import { DatabaseModule } from '@database/db.module'
import { AssignmentModule } from '@modules/Assignmnets/Assignment.module'
import { AssignmentSubmissionModule } from '@modules/Assgnminet_submossionn/assignment-submission.module'
import { GradesModule } from '@modules/Grades/Grades.module'
import { StudentsModule } from '@modules/students/students.module'
import { Module } from '@nestjs/common'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
import { AccessTokenGuard } from './common'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    GlobalCacheModule,
    RedisModule,
    AssignmentModule,
    AssignmentSubmissionModule,
    GradesModule,
    StudentsModule,
  ],
  providers: [
    CustomConfigService,
    DiscordNotificationService,
    {
      provide: APP_INTERCEPTOR,
      useClass: CustomCacheInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: AccessTokenGuard,
    }
  ],
})
export class AppModule { }

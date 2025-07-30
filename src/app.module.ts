import { GlobalCacheModule } from '@common/cache'
import { ConfigModule, CustomConfigService } from '@common/config'
import { GlobalExceptionFilter } from '@common/filters'
import { CustomCacheInterceptor } from '@common/interceptors'
import { DiscordNotificationService, RedisModule } from '@common/services'
import { DatabaseModule } from '@database/db.module'
import { AdminModule } from '@modules/admin/admin.module'
import { AssignmentModule } from '@modules/Assignmnets/Assignment.module'
import { AssignmentSubmissionModule } from '@modules/ass_sub/assignment-submission.module'
import { AuthModule } from '@modules/auth/auth.module'
import { EnumsModule } from '@modules/enums/enums.module'
import { GradesModule } from '@modules/Grades/Grades.module'
import { ProgramManagementModule } from '@modules/program-management/program-management.module'
import { RefreshTokenModule } from '@modules/refresh-token/refreshToken.module'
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
    ProgramManagementModule,
    EnumsModule,
    AdminModule,
    AssignmentModule,
    AssignmentSubmissionModule,
    AuthModule,
    GradesModule,
    RefreshTokenModule,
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
    // {
    //   provide: APP_GUARD,
    //   useClass: AccessTokenGuard,
    // }
  ],
})
export class AppModule { }

import { GlobalCacheModule } from '@common/cache'
import { ConfigModule, CustomConfigService } from '@common/config'
import { GlobalExceptionFilter } from '@common/filters'
import { CustomCacheInterceptor } from '@common/interceptors'
import { DiscordNotificationService, RedisModule } from '@common/services'
import { SmartDocsModule } from '@common/smart-docs'
import { DatabaseModule } from '@database/db.module'
import { AssignmentSubmissionModule } from '@modules/assignment-submissions/assignment-submission.module'
import { AssignmentModule } from '@modules/assignments/assignments.module'
import { AuthModule } from '@modules/auth/auth.module'
import { EnumsModule } from '@modules/enums/enums.module'
import { GradesModule } from '@modules/grades/grades.module'
import { ManagementModule } from '@modules/management/management.module'
import { ProgramManagementModule } from '@modules/program-management/program-management.module'
import { RefreshTokenModule } from '@modules/refresh-token/refreshToken.module'
import { StudentsModule } from '@modules/students/students.module'
import { StudentAuthModule } from '@modules/student-auth/student-auth.module'
import { Module } from '@nestjs/common'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
import { AccessTokenGuard } from './common'

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    GlobalCacheModule,
    RedisModule,
    SmartDocsModule.forRoot({
      enableCircularReferenceResolution: true,
      enableAutomaticErrorDocumentation: true,
      enableGlobalSchemaTransforms: true,
      schemas: {
        autoRegister: true,
      },
    }),
    ProgramManagementModule,
    EnumsModule,
    ManagementModule,
    AuthModule,
    RefreshTokenModule,
    AssignmentModule,
    AssignmentSubmissionModule,
    GradesModule,
    StudentsModule,
    StudentAuthModule,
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
    },
  ],
})
export class AppModule { }

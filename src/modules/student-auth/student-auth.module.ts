import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { ConfigModule } from '@nestjs/config'
import { AccessTokenGuard } from '@common/guards/access-token.guard'
import { RefreshTokenGuard } from '@common/guards/refresh-token.guard'
import { RolesGuard } from '@common/guards/roles.guard'
import { HashService } from '@common/services/hashing.service'
import { JwtService } from '@common/services/jwt.service'
import { JwtStrategy } from '@common/strategies/jwt.strategy'
import { EmailService } from '@common/services/email.service'
import { StudentsModule } from '../students/students.module'
import { RefreshTokenModule } from '../refresh-token/refreshToken.module'
import { StudentAuthController } from './controllers/student-auth.controller'
import { StudentAuthService } from './services/student-auth'
import { GoogleOAuthService } from './services/google-oauth.service'
import { FacebookOAuthService } from './services/facebook-oauth.service'

@Module({
    imports: [
        ConfigModule,
        RefreshTokenModule,
        StudentsModule,
        JwtModule.register({}),
    ],
    controllers: [
        StudentAuthController,
    ],
    providers: [
        StudentAuthService,
        JwtService,
        JwtStrategy,
        HashService,
        EmailService,
        GoogleOAuthService,
        FacebookOAuthService,
        AccessTokenGuard,
        RefreshTokenGuard,
        RolesGuard,
    ],
    exports: [
        StudentAuthService,
    ],
})
export class StudentAuthModule { }

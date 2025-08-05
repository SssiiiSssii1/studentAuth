import { EmailService } from '@common/services/email.service'
import { HashService } from '@common/services/hashing.service'
import { JwtService } from '@common/services/jwt.service'
import { JwtStrategy } from '@common/strategies/jwt.strategy'
import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { ManagementRepository } from '../management/repositories/management.repository'
import { ManagementModule } from '../management/management.module'
import { RefreshTokenModule } from '../refresh-token/refreshToken.module'
import { AuthController } from './controllers/auth.controller'
import { InstructorAuthController } from './controllers/instructor.auth.controller'
import { AuthService } from './Services/auth.service'
import { InstructorAuthService } from './Services/instructor.auth.service'

@Module({
    imports: [ManagementModule, RefreshTokenModule, JwtModule.register({})],
    controllers: [AuthController, InstructorAuthController],
    providers: [
        AuthService,
        JwtService,
        JwtStrategy,
        InstructorAuthService,
        ManagementRepository,
        HashService,
        EmailService,
    ],
    exports: [AuthService],
})
export class AuthModule { }

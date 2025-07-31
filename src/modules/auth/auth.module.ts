import { AccessTokenGuard } from '@common/guards/access-token.guard'
import { RefreshTokenGuard } from '@common/guards/refresh-token.guard'
import { RolesGuard } from '@common/guards/roles.guard'
import { EmailService } from '@common/services/email.service'
import { HashService } from '@common/services/hashing.service'
import { JwtService } from '@common/services/jwt.service'
import { JwtStrategy } from '@common/strategies/jwt.strategy'
import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { AdminModule } from '../admin/admin.module'
import { InstructorRepository } from '../instructors/repositories/instructor.repository'
import { RefreshTokenModule } from '../refresh-token/refreshToken.module'
import { AuthController } from './controllers/admin.auth.controller'
import { InstructorAuthController } from './controllers/instructor.auth.controller'
import { AuthService } from './Services/admin.auth.service'
import { InstructorAuthService } from './Services/instructor.auth.service'
import { ManagementModule } from '../management/management.module'

@Module({
    imports: [ManagementModule , 
        RefreshTokenModule, AdminModule, JwtModule.register({})],
    controllers: [AuthController, InstructorAuthController],
    providers: [
        AuthService,
        HashService,
        EmailService,
        JwtService,
        AccessTokenGuard,
        RolesGuard,
        RefreshTokenGuard,
        JwtStrategy,
        InstructorAuthService,
        InstructorRepository,
    ],
    exports: [AuthService],
})
export class AuthModule { }
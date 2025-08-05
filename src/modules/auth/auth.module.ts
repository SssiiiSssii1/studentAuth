import { AccessTokenGuard } from '@common/guards/access-token.guard'
import { RefreshTokenGuard } from '@common/guards/refresh-token.guard'
import { RolesGuard } from '@common/guards/roles.guard'
import { EmailService } from '@common/services/email.service'
import { HashService } from '@common/services/hashing.service'
import { JwtService } from '@common/services/jwt.service'
import { JwtStrategy } from '@common/strategies/jwt.strategy'
import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { AdminModule } from '../admin/admin.module'
import { RefreshTokenModule } from '../refresh-token/refreshToken.module'
import { AuthController } from './controllers/admin.auth.controller'
import { AuthService } from './Services/admin.auth.service'

@Module({
    imports: [ConfigModule, RefreshTokenModule, AdminModule, JwtModule.register({})],
    controllers: [AuthController],
    providers: [
        AuthService,
        HashService,
        EmailService,
        JwtService,
        AccessTokenGuard,
        RolesGuard,
        RefreshTokenGuard,
        JwtStrategy,
    ],
    exports: [AuthService, AccessTokenGuard, RolesGuard, RefreshTokenGuard, JwtStrategy],
})
export class AuthModule { }

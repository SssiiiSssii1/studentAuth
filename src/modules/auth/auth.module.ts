import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { AccessTokenGuard } from '@common/guards/access-token.guard';
import { RefreshTokenGuard } from '@common/guards/refresh-token.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { EmailService } from '@common/services/email.service';
import { HashService } from '@common/services/hashing.service';
import { JwtService } from '@common/services/jwt.service';
import { JwtStrategy } from '@common/strategies/jwt.strategy';
import { ManagementModule } from '../management/management.module';
import { ManagementRepository } from '../management/repositories/management.repository';
import { RefreshTokenModule } from '../refresh-token/refreshToken.module';
import { AuthController } from './controllers/auth.controller';
import { InstructorAuthController } from './controllers/instructor.auth.controller';
import { AuthService } from './Services/auth.service';
import { InstructorAuthService } from './Services/instructor.auth.service';

@Module({
    imports: [
        ConfigModule,
        RefreshTokenModule,
        ManagementModule,
        JwtModule.register({}),
    ],
    controllers: [
        AuthController,
        InstructorAuthController,
    ],
    providers: [
        AuthService,
        InstructorAuthService,
        JwtService,
        JwtStrategy,
        HashService,
        EmailService,
        ManagementRepository,
        AccessTokenGuard,
        RefreshTokenGuard,
        RolesGuard,
    ],
    exports: [
        AuthService,
    ],
})
export class AuthModule { }

import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AdminModule } from '../Admin/admin.module';
import { RefreshTokenModule } from '../RefreshToken/refreshToken.module';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { HashService } from '../../common/services/hashing.service';
import { EmailService } from '../../common/services/email.service';
import { JwtService } from '../../common/services/jwt.service';
import { AccessTokenGuard } from '../../common/guards/access-token.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { RefreshTokenGuard } from '../../common/guards/refresh-token.guard';
import { JwtStrategy } from '../../common/strategies/jwt.strategy';

@Module({
    imports: [
        ConfigModule,
        RefreshTokenModule,
        AdminModule,
        JwtModule.register({}), // Minimal configuration since our service handles options
    ],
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
    exports: [
        AuthService,
        AccessTokenGuard,
        RolesGuard,
        RefreshTokenGuard,
        JwtStrategy,
    ],
})
export class AuthModule { }

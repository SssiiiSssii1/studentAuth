import { Module } from '@nestjs/common';
import { AuthController } from './controllers/admin.auth.controller';
import { AuthService } from './Services/admin.auth.service';
import { AdminModule } from '../admin/admin.module';
import { RefreshTokenModule } from '../refresh-token/refreshToken.module';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { HashService } from '@common/services/hashing.service';
import { EmailService } from '@common/services/email.service';
import { JwtService } from '@common/services/jwt.service';
import { AccessTokenGuard } from '@common/guards/access-token.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { RefreshTokenGuard } from '@common/guards/refresh-token.guard';
import { JwtStrategy } from '@common/strategies/jwt.strategy';
import { InstructorAuthController } from './controllers/instructor.auth.controller';
import { InstructorAuthService } from './Services/instructor.auth.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstructorEntity } from '../instructors/entities/instructor.entity';
import { InstructorRepository } from '../instructors/repositories/instructor.repository';

@Module({
    imports: [
        ConfigModule,
        RefreshTokenModule,
        AdminModule,
        JwtModule.register({}),
        TypeOrmModule.forFeature([InstructorEntity]),
    ],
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
    exports: [
        AuthService,
        AccessTokenGuard,
        RolesGuard,
        RefreshTokenGuard,
        JwtStrategy,
    ],
})
export class AuthModule { }

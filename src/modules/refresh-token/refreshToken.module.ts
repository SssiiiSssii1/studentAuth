import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshTokenEntity } from './entities/refreshToken.entity';
import { RefreshTokenRepo } from './repositories/refreshToken.repo';
import { RefreshTokenService } from './services/refreshToken.service';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { JwtService } from '@src/common/services/jwt.service';
import { ManagementModule } from '@modules/management/management.module';
import { StudentsModule } from '@modules/students/students.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RefreshTokenEntity]),
    ConfigModule,
    JwtModule.register({}),
    ManagementModule,
    StudentsModule,
  ],
  providers: [
    RefreshTokenService,
    RefreshTokenRepo,
    JwtService,
  ],
  exports: [RefreshTokenService, RefreshTokenRepo],
})
export class RefreshTokenModule { }

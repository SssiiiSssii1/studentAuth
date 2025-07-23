import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshTokenEntity } from './Domain/Enities/refreshToken.enitiy';
import { RefreshTokenRepo } from './Infrastructure/Repos/refreshToken.repo';
import { RefreshTokenService } from './refreshToken.service';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { JwtService } from '../../common/services/jwt.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([RefreshTokenEntity]),
    ConfigModule,
    JwtModule.register({}), // Minimal configuration since our service handles options
  ],
  providers: [
    RefreshTokenService,
    RefreshTokenRepo,
    JwtService,
    {
      provide: 'IRefreshTokenRepo',
      useClass: RefreshTokenRepo
    },
  ],
  exports: [RefreshTokenService, RefreshTokenRepo],
})
export class RefreshTokenModule { }

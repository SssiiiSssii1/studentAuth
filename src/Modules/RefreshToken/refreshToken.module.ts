import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshTokenEntity } from './Domain/Enities/refreshToken.enitiy';
import { RefreshTokenRepo } from './Infrastructure/Repos/refreshToken.repo';
import { RefreshTokenService } from './refreshToken.service';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    TypeOrmModule.forFeature([RefreshTokenEntity]),
    JwtModule.register({}),
  ],
  providers: [
    RefreshTokenService,
    { provide: 'IRefreshTokenRepo', useClass: RefreshTokenRepo },
  ],
  exports: [RefreshTokenService],
})
export class RefreshTokenModule { }

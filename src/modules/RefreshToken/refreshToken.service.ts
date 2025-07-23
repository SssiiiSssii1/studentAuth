import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AdminEntity } from '../Admin/Domian/Entities/admin.entity';
import * as crypto from 'crypto';
import { JwtService } from '../../common/services/jwt.service';
import { ConfigService } from '@nestjs/config';
import { RefreshTokenRepo } from './Infrastructure/Repos/refreshToken.repo';
import { AbstractService } from '../../common/abstract/abstract.service';
import { RefreshTokenEntity } from './Domain/Enities/refreshToken.enitiy';

@Injectable()
export class RefreshTokenService extends AbstractService<RefreshTokenEntity> {
    constructor(
        private readonly refreshTokenRepo: RefreshTokenRepo,
        private jwtS: JwtService,
        private readonly configService: ConfigService,
    ) {
        super(refreshTokenRepo);
    }

    async createRefreshToken(admin: AdminEntity): Promise<RefreshTokenEntity> {
        const token = crypto.randomBytes(64).toString('hex');
        const expires = new Date();
        expires.setDate(expires.getDate() + 7); // 7 days

        return await this.refreshTokenRepo.createRefreshToken(token, expires, admin);
    }

    async refreshAccessToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }> {
        const storedToken = await this.refreshTokenRepo.findByToken(refreshToken);

        if (!storedToken || storedToken.is_revoked) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        if (storedToken.expires_at < new Date()) {
            throw new UnauthorizedException('Refresh token has expired');
        }

        // Revoke the old token
        await this.refreshTokenRepo.revokeToken(refreshToken);

        // Create new tokens
        const payload = this.jwtS.generateTokenPayload(storedToken.admin, 'access');
        const newAccessToken = this.jwtS.generateToken(payload, 'access');
        const newRefreshToken = await this.createRefreshToken(storedToken.admin);

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken.token,
        };
    }

    async revokeToken(refreshToken: string): Promise<void> {
        await this.refreshTokenRepo.revokeToken(refreshToken);
    }
}

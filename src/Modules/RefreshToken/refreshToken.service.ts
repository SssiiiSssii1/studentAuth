import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { IRefreshTokenRepo } from './Domain/Interfaces/refreshTokenRepo.interface';
import { IRefreshToken } from './Domain/Interfaces/refreshToken.interface';
import { AdminEntity } from '../Admin/Domian/Entities/admin.entity';
import * as crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RefreshTokenService {
    constructor(@Inject('IRefreshTokenRepo') private readonly repo: IRefreshTokenRepo, private jwtS: JwtService, private readonly configService: ConfigService,) { }

    async createRefreshToken(admin: AdminEntity): Promise<IRefreshToken> {
        const token = crypto.randomBytes(64).toString('hex');
        const expires = new Date();
        expires.setDate(expires.getDate() + 7); // 7 أيام

        return this.repo.save({
            token,
            expires_at: expires,
            is_revoked: false,
            admin,
        });
    }

    async refreshAccessToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }> {
        const storedToken = await this.repo.findByToken(refreshToken);

        if (!storedToken || storedToken.is_revoked) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        if (storedToken.expires_at < new Date()) {
            throw new UnauthorizedException('Refresh token has expired');
        }

   
        await this.repo.revoke(refreshToken);

     
        const payload = {
            sub: storedToken.admin.id,
            role: storedToken.admin.role,
            email: storedToken.admin.email,
        };


        const accessToken = this.jwtS.sign(payload, {
            secret: this.configService.get<string>('JWT_SECRET')!,
            expiresIn: '15m',
        });

   
        const newRefreshToken = await this.createRefreshToken(storedToken.admin);

        return {
            accessToken,
            refreshToken: newRefreshToken.token,
        };
    }



    async revokeToken(token: string): Promise<void> {
        await this.repo.revoke(token);
    }
}

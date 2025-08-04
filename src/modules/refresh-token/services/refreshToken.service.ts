import { Injectable, UnauthorizedException } from '@nestjs/common'
import * as crypto from 'crypto'
import { AbstractService } from '@common/abstract/abstract.service'
import { CustomConfigService } from '@common/config/config.service'
import { JwtService } from '@common/services/jwt.service'
import { TokenType, UserType } from '@common/types/token.type'
import { RefreshTokenEntity } from '../entities/refreshToken.enitiy'
import { RefreshTokenRepo } from '../repositories/refreshToken.repo'
import { AdminEntity } from '@modules/admin/entities/admin.entity'

@Injectable()
export class RefreshTokenService extends AbstractService<RefreshTokenEntity> {
    constructor(
        private readonly refreshTokenRepo: RefreshTokenRepo,
        private jwtService: JwtService,
        private readonly configService: CustomConfigService,
    ) {
        super(refreshTokenRepo)
    }

    async createRefreshToken(admin: AdminEntity): Promise<RefreshTokenEntity> {
        const token = crypto.randomBytes(64).toString('hex')
        const expires = new Date(Date.now() + this.configService.getRefreshTokenExpiryMs())

        return await this.refreshTokenRepo.createRefreshToken(token, expires, admin)
    }

    async refreshAccessToken(refreshToken: string): Promise<{
        accessToken: string
        refreshToken: string
    }> {
        const storedToken = await this.refreshTokenRepo.findByToken(refreshToken)

        if (!storedToken || storedToken.is_revoked) {
            throw new UnauthorizedException('Invalid refresh token')
        }

        if (storedToken.expires_at < new Date()) {
            throw new UnauthorizedException('Refresh token has expired')
        }

        // Revoke the old token
        await this.refreshTokenRepo.revokeToken(refreshToken)

        // Create new tokens
        const payload = this.jwtService.generateTokenPayload(storedToken.admin, TokenType.ACCESS, UserType.ADMIN)
        const newAccessToken = this.jwtService.generateToken(payload, TokenType.ACCESS)
        const newRefreshToken = await this.createRefreshToken(storedToken.admin)

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken.token,
        }
    }

    async revokeToken(refreshToken: string): Promise<void> {
        await this.refreshTokenRepo.revokeToken(refreshToken)
    }
}

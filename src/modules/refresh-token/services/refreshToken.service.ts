import { Injectable, UnauthorizedException } from '@nestjs/common'
import * as crypto from 'crypto'
import { AbstractService } from '@common/abstract/abstract.service'
import { CustomConfigService } from '@common/config/config.service'
import { JwtService } from '@common/services/jwt.service'
import { TokenType } from '@common/types/token.type'
import { RefreshTokenEntity } from '../entities/refreshToken.entity'
import { RefreshTokenRepo } from '../repositories/refreshToken.repo'
import { ManagementEntity } from '@modules/management/entities/management.entity'
import { Role } from '@common/enums/role.enum'

@Injectable()
export class RefreshTokenService extends AbstractService<RefreshTokenEntity> {
    constructor(
        private readonly refreshTokenRepo: RefreshTokenRepo,
        private jwtService: JwtService,
        private readonly configService: CustomConfigService,
    ) {
        super(refreshTokenRepo)
    }

    async createRefreshToken(user: ManagementEntity): Promise<RefreshTokenEntity> {
        const token = crypto.randomBytes(64).toString('hex')
        const expires = new Date(Date.now() + this.configService.getRefreshTokenExpiryMs())

        return await this.refreshTokenRepo.createRefreshToken(token, expires, user)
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
        const user = storedToken.manager
        const userType = user.role === Role.ADMIN ? Role.ADMIN : Role.INSTRUCTOR

        const payload = this.jwtService.generateTokenPayload(user, TokenType.ACCESS, userType)
        const newAccessToken = this.jwtService.generateToken(payload, TokenType.ACCESS)
        const newRefreshToken = await this.createRefreshToken(user)

        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken.token,
        }
    }

    async revokeToken(refreshToken: string): Promise<void> {
        await this.refreshTokenRepo.revokeToken(refreshToken)
    }

    async revokeAllUserTokens(userId: string): Promise<void> {
        await this.updateBy(
            { user_id: userId, is_revoked: false },
            { is_revoked: true }
        )
    }
}
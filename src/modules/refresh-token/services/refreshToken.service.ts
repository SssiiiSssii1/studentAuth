import { Injectable, UnauthorizedException } from '@nestjs/common'
import * as crypto from 'crypto'
import { AbstractService } from '@common/abstract/abstract.service'
import { JwtService } from '@common/services/jwt.service'
import { TokenType, UserType } from '@common/types/token.type'
import { RefreshTokenEntity } from '../entities/refreshToken.enitiy'
import { RefreshTokenRepo } from '../repositories/refreshToken.repo'
import { AdminEntity } from '@modules/admin/entities/admin.entity'
import { InstructorEntity } from '@src/modules/instructors/entities/instructor.entity'

@Injectable()
export class RefreshTokenService extends AbstractService<RefreshTokenEntity> {
    constructor(
        private readonly refreshTokenRepo: RefreshTokenRepo,
        private jwtService: JwtService,
    ) {
        super(refreshTokenRepo)
    }

    async createRefreshToken(user: AdminEntity | InstructorEntity): Promise<RefreshTokenEntity> {
        const token = crypto.randomBytes(64).toString('hex')
        const expires = new Date()
        expires.setDate(expires.getDate() + 7) // 7 days

        if (user.role=='admin') { // This is AdminEntity
            return await this.refreshTokenRepo.createRefreshToken(token, expires, user as AdminEntity)
        } else { // This is InstructorEntity
            return await this.refreshTokenRepo.createInstructorRefreshToken(token, expires, user as InstructorEntity)
        }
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
        const user = storedToken.admin || storedToken.instructor
        const userType = storedToken.admin ? UserType.ADMIN : UserType.INSTRUCTOR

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
}

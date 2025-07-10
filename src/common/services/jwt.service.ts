import { Inject, Injectable } from '@nestjs/common'
import { JwtService as MainJwtService } from '@nestjs/jwt'
import { CustomConfigService } from '../config/config.service'
import { TokenPayloadDto } from '../types/token.type'

type TokenType = 'access' | 'refresh' | 'password_reset'

@Injectable()
export class JwtService extends MainJwtService {
  @Inject(CustomConfigService)
  private readonly configService: CustomConfigService



  /**
   * Verify and decode a JWT token based on type
   * @param token JWT token to verify
   * @param _type Token type (e.g., 'access', 'refresh', 'password_reset')
   * @returns Decoded payload or null if invalid
   */
  verifyToken<T extends object = TokenPayloadDto>(
    token: string,
  ): T | null {
    try {
      return this.verify<T>(token, {
        secret: this.configService.getJwtSecret(),
        ignoreExpiration: true,
      })
    } catch (err) {
      return null
    }
  }

}

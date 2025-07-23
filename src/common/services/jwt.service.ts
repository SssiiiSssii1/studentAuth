import { Inject, Injectable } from '@nestjs/common'
import { JwtSignOptions, JwtService as MainJwtService } from '@nestjs/jwt'
import { CustomConfigService } from '../config/config.service'
import { TokenPayload } from '../types/token.type'
import { AdminEntity } from '../../modules/Admin/Domian/Entities/admin.entity'

type TokenType = 'access' | 'refresh' | 'password_reset'

@Injectable()
export class JwtService extends MainJwtService {
  @Inject(CustomConfigService)
  private readonly configService: CustomConfigService

  /**
   * Generate a JWT token with dynamic options
   * @param userPayload User-specific payload
   * @param type Token type (e.g., 'access', 'refresh', 'password_reset')
   * @returns Signed JWT token
   */
  generateToken<T extends object = TokenPayload>(
    userPayload: T,
    type: TokenType,
  ): string {
    const options: JwtSignOptions = this.getTokenOptions(type)
    return this.sign(userPayload, options)
  }

  /**
   * Verify and decode a JWT token based on type
   * @param token JWT token to verify
   * @param type Token type (e.g., 'access', 'refresh', 'password_reset')
   * @returns Decoded payload or null if invalid
   */
  verifyToken<T extends object = TokenPayload>(
    token: string,
    type: TokenType,
  ): T | null {
    try {
      return this.verify<T>(token, this.getVerificationOptions(type))
    } catch (err) {
      return null
    }
  }

  /**
   * Generate a standardized token payload
   * @param user User entity
   * @param type Token type (e.g., 'access', 'refresh', 'password_reset')
   * @returns TokenPayload object
   */
  generateTokenPayload(user: AdminEntity, type: TokenType): TokenPayload {
    // Extract first and last name from fullName if available
    const nameParts = user.fullName ? user.fullName.split(' ') : ['', '']
    const firstName = nameParts[0] || ''
    const lastName = nameParts.slice(1).join(' ') || ''

    return {
      sub: user.id.toString(),
      email: user.email,
      first_name_en: firstName,
      last_name_en: lastName,
      role: user.role,
      userType: 'admin',
      type,
    }
  }

  /**
   * Get token signing options based on type
   * @param type Token type (e.g., 'access', 'refresh', 'password_reset')
   * @returns SignOptions for JWT
   */
  private getTokenOptions(type: TokenType): JwtSignOptions {
    switch (type) {
      case 'refresh':
        return {
          secret: this.configService.getRefershTokenSecret(),
          expiresIn: this.getRefershTTLForMobile(),
        }
      case 'password_reset':
        return {
          secret: this.configService.getJwtSecret(),
          expiresIn: this.configService.getRestTokenExpireAt(),
        }
      default:
        return {
          secret: this.configService.getJwtSecret(),
          expiresIn: this.configService.getJwtExpiresIn(),
        }
    }
  }

  /**
   * Get verification options based on token type
   * @param type Token type (e.g., 'access', 'refresh', 'password_reset')
   * @returns Verification options for JWT
   */
  private getVerificationOptions(type: TokenType) {
    switch (type) {
      case 'refresh':
        return {
          secret: this.configService.getRefershTokenSecret(),
          ignoreExpiration: false,
        }
      case 'password_reset':
        return {
          secret: this.configService.getJwtSecret(),
          ignoreExpiration: false,
        }
      default:
        return {
          secret: this.configService.getJwtSecret(),
          ignoreExpiration: true,
        }
    }
  }

  getRefershTTLForWeb(): string {
    return this.configService.get('TTL_REFRESH_TOKEN_FOR_WEB', '15m') // 15 minutes for web
  }

  getRefershTTLForMobile(): string {
    return this.configService.get('TTL_REFRESH_TOKEN_FOR_MOBILE', '2w') // 2 weeks for mobile
  }
}

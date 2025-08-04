import { Inject, Injectable } from '@nestjs/common'
import { JwtSignOptions, JwtService as MainJwtService } from '@nestjs/jwt'
import { CustomConfigService } from '../config/config.service'
import { Role } from '../enums/role.enum'
import { TokenPayload, TokenType } from '../types/token.type'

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
  generateToken<T extends object = TokenPayload>(userPayload: T, type: TokenType): string {
    const options: JwtSignOptions = this.getTokenOptions(type)
    return this.sign(userPayload, options)
  }

  /**
   * Verify and decode a JWT token based on type
   * @param token JWT token to verify
   * @param type Token type (e.g., 'access', 'refresh', 'password_reset')
   * @returns Decoded payload or null if invalid
   */
  verifyToken<T extends object = TokenPayload>(token: string, type: TokenType): T | null {
    try {
      return this.verify<T>(token, this.getVerificationOptions(type))
    } catch (err) {
      return null
    }
  }

  /**
   * Generate a standardized token payload
   * @param user User entity (ManagementEntity)
   * @param type Token type
   * @param userType Type of user (admin, instructor, student)
   * @returns TokenPayload object
   */
  generateTokenPayload(user: any, type: TokenType, userType: Role): TokenPayload {
    // Handle both fullName and name properties from ManagementEntity
    const name = user.fullName || user.name || ''

    return {
      sub: user.id.toString(),
      email: user.email,
      name,
      userType,
      type,
    }
  }

  /**
   * Get token signing options based on type
   * @param type Token type
   * @returns SignOptions for JWT
   */
  private getTokenOptions(type: TokenType): JwtSignOptions {
    switch (type) {
      case TokenType.REFRESH:
        return {
          secret: this.configService.getRefershTokenSecret(),
          expiresIn: this.getRefreshExpiresIn(),
        }
      case TokenType.PASSWORD_RESET:
        return {
          secret: this.configService.getJwtSecret(),
          expiresIn: this.configService.getRestTokenExpireAt(),
        }
      default: // TokenType.ACCESS
        return {
          secret: this.configService.getJwtSecret(),
          expiresIn: this.configService.getJwtExpiresIn(),
        }
    }
  }

  /**
   * Get verification options based on token type
   * @param type Token type
   * @returns Verification options for JWT
   */
  private getVerificationOptions(type: TokenType) {
    switch (type) {
      case TokenType.REFRESH:
        return {
          secret: this.configService.getRefershTokenSecret(),
          ignoreExpiration: false,
        }
      case TokenType.PASSWORD_RESET:
        return {
          secret: this.configService.getJwtSecret(),
          ignoreExpiration: false,
        }
      default: // TokenType.ACCESS
        return {
          secret: this.configService.getJwtSecret(),
          ignoreExpiration: false,
        }
    }
  }

  getRefreshExpiresIn(): string {
    return this.configService.getRefreshExpiresIn()
  }
}

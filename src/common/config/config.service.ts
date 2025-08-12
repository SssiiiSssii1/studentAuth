import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class CustomConfigService {
  constructor(private configService: ConfigService) { }

  isDev(): boolean {
    return this.getAppEnv() !== 'PROD'
  }

  get<T>(key: string, def?: T): T {
    const value = this.configService.get<T>(key)
    return value !== undefined ? value : (def as T)
  }

  getBoolean(key: string, def = false): boolean {
    const value = this.configService.get<string>(key)
    return value === 'true' ? true : value === 'false' ? false : def
  }

  // Application Configuration
  getHost(): string {
    return this.get<string>('HOST', '0.0.0.0')
  }

  getPort(): string {
    return this.get<string>('PORT', '3000')
  }

  getAppEnv(): string {
    return this.get<string>('APP_ENV', 'DEV')
  }

  getNodeEnv(): string {
    return this.get<string>('NODE_ENV', 'development')
  }

  // Database Configuration - No defaults for security
  getDbHost(): string {
    const host = this.configService.get<string>('DB_HOST')
    if (!host) {
      throw new Error('DB_HOST environment variable is required')
    }
    return host
  }

  getDbPort(): string {
    const port = this.configService.get<string>('DB_PORT')
    if (!port) {
      throw new Error('DB_PORT environment variable is required')
    }
    return port
  }

  getDbUserName(): string {
    const username = this.configService.get<string>('DB_USERNAME')
    if (!username) {
      throw new Error('DB_USERNAME environment variable is required')
    }
    return username
  }

  getDbPassword(): string {
    const password = this.configService.get<string>('DB_PASSWORD')
    if (!password) {
      throw new Error('DB_PASSWORD environment variable is required')
    }
    return password
  }

  getDbName(): string {
    const dbName = this.configService.get<string>('DB_DATABASE')
    if (!dbName) {
      throw new Error('DB_NAME environment variable is required')
    }
    return dbName
  }

  getDbType(): string {
    const dbType = this.configService.get<string>('DB_TYPE')
    if (!dbType) {
      throw new Error('DB_TYPE environment variable is required')
    }
    return dbType
  }

  getDbSync(): boolean {
    return this.getBoolean('DB_SYNCHRONIZE', false)
  }

  // JWT Configuration - No defaults for security
  getJwtSecret(): string {
    const secret = this.configService.get<string>('JWT_SECRET')
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is required')
    }
    return secret
  }

  getJwtExpiresIn(): string {
    const expiresIn = this.get<string>('JWT_EXPIRES_IN')
    if (!expiresIn) {
      throw new Error('JWT_EXPIRES_IN environment variable is required')
    }
    return expiresIn
  }

  getRefershTokenSecret(): string {
    const refreshSecret = this.configService.get<string>('REFRESH_TOKEN_SECRET')
    if (!refreshSecret) {
      throw new Error('REFRESH_TOKEN_SECRET environment variable is required')
    }
    return refreshSecret
  }

  getRefreshExpiresIn(): string {
    const refreshExpiresIn = this.get<string>('REFRESH_TOKEN_EXPIRES_IN')
    if (!refreshExpiresIn) {
      throw new Error('REFRESH_TOKEN_EXPIRES_IN environment variable is required')
    }
    return refreshExpiresIn
  }

  getRestTokenExpireAt(): string {
    const resetTokenExpireAt = this.get<string>('RESET_TOKEN_EXPIRES_IN')
    if (!resetTokenExpireAt) {
      throw new Error('RESET_TOKEN_EXPIRES_IN environment variable is required')
    }
    return resetTokenExpireAt
  }

  // Redis Configuration
  getRedisUrl(): string {
    return this.get<string>('REDIS_URL', 'redis://localhost:6379')
  }

  // S3 Configuration - No defaults for security
  getS3Region(): string {
    const region = this.configService.get<string>('S3_REGION')
    if (!region) {
      throw new Error('S3_REGION environment variable is required')
    }
    return region
  }

  getS3BucketName(): string {
    const bucketName = this.configService.get<string>('S3_BUCKET_NAME')
    if (!bucketName) {
      throw new Error('S3_BUCKET_NAME environment variable is required')
    }
    return bucketName
  }

  getS3AccessKeyId(): string {
    const accessKey = this.configService.get<string>('S3_ACCESS_KEY')
    if (!accessKey) {
      throw new Error('S3_ACCESS_KEY environment variable is required')
    }
    return accessKey
  }

  getS3SecretAccessKey(): string {
    const secretKey = this.configService.get<string>('S3_SECRET_KEY')
    if (!secretKey) {
      throw new Error('S3_SECRET_KEY environment variable is required')
    }
    return secretKey
  }

  getS3_ENDPOINT(): string {
    const endpoint = this.configService.get<string>('S3_ENDPOINT')
    if (!endpoint) {
      throw new Error('S3_ENDPOINT environment variable is required')
    }
    return endpoint
  }

  // Admin Configuration - No defaults for security
  getAdminEmail(): string {
    const email = this.configService.get<string>('ADMIN_EMAIL')
    if (!email) {
      throw new Error('ADMIN_EMAIL environment variable is required')
    }
    return email
  }

  getAdminFullName(): string {
    const fullName = this.configService.get<string>('ADMIN_FULLNAME')
    if (!fullName) {
      throw new Error('ADMIN_FULL_NAME environment variable is required')
    }
    return fullName
  }

  getAdminPassword(): string {
    const password = this.configService.get<string>('ADMIN_PASSWORD')
    if (!password) {
      throw new Error('ADMIN_PASSWORD environment variable is required')
    }
    return password
  }

  // SMTP Configuration
  getSmtpHost(): string {
    const host = this.configService.get<string>('SMTP_HOST');
    if (!host) throw new Error('SMTP_HOST environment variable is required');
    return host;
  }

  getSmtpPort(): number {
    const port = this.configService.get<string>('SMTP_PORT');
    if (!port) throw new Error('SMTP_PORT environment variable is required');
    return parseInt(port, 10);
  }

  getSmtpUser(): string {
    const user = this.configService.get<string>('SMTP_USER', '');
    if (!user && !this.isDev()) throw new Error('SMTP_USER environment variable is required');
    return user;
  }

  getSmtpPass(): string {
    const pass = this.configService.get<string>('SMTP_PASS', '');
    if (!pass && !this.isDev()) throw new Error('SMTP_PASS environment variable is required');
    return pass;
  }

  getMailFrom(): string {
    const from = this.configService.get<string>('MAIL_FROM');
    if (!from) throw new Error('MAIL_FROM environment variable is required');
    return from;
  }

  // Cookies Configuration
  getCookiesDomain(): string | undefined {
    return this.configService.get<string>('COOKIES_DOMAIN');
  }

  // Cookies Configuration
  getAllowedOrigins(): string[] | undefined {
    const origins = this.configService.get<string>('ALLOWED_ORIGINS');
    if (!origins) return undefined;
    return origins.split(',');
  }

  getAccessTokenExpiryMs(): number {
    const expiresIn = this.getJwtExpiresIn();
    return this.convertExpiryToMs(expiresIn);
  }

  getRefreshTokenExpiryMs(): number {
    const expiresIn = this.getRefreshExpiresIn();
    return this.convertExpiryToMs(expiresIn);
  }

  private convertExpiryToMs(expiry: string): number {
    const unit = expiry.slice(-1);
    const value = parseInt(expiry.slice(0, -1));

    switch (unit) {
      case 's': return value * 1000;
      case 'm': return value * 60 * 1000;
      case 'h': return value * 60 * 60 * 1000;
      case 'd': return value * 24 * 60 * 60 * 1000;
      default: throw new Error(`Invalid expiry format: ${expiry}. Use formats like '15m', '1h', '7d'`);
    }
  }
}

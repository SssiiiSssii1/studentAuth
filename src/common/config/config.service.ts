import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class CustomConfigService {
  constructor(private configService: ConfigService) { }

  isDev(): boolean {
    return this.getAppEnv() === 'DEV'
  }

  get<T>(key: string, def?: T): T {
    const value = this.configService.get<T>(key)
    return value !== undefined ? value : (def as T)
  }

  getBoolean(key: string, def = false): boolean {
    const value = this.configService.get<string>(key)
    return value === 'true' ? true : value === 'false' ? false : def
  }

  getHost(): string {
    return this.get<string>('HOST', '0.0.0.0')
  }

  getPort(): string {
    return this.get<string>('PORT', '3000')
  }

  getAppEnv(): string {
    return this.get<string>('APP_ENV', 'DEV')
  }

  getDbHost(): string {
    return this.get<string>('DB_HOST', '')
  }

  getDbPort(): string {
    return this.get<string>('DB_PORT', '')
  }

  getDbUserName(): string {
    return this.get<string>('DB_USERNAME', '')
  }

  getDbPassword(): string {
    return this.get<string>('DB_PASSWORD', '')
  }

  getDbName(): string {
    return this.get<string>('DB_DATABASE', '')
  }

  getDbType(): string {
    return this.get<string>('DB_TYPE', '')
  }

  getJwtSecret(): string {
    return this.get<string>('JWT_SECRET', '')
  }

  getJwtExpiresIn(): string {
    return this.get<string>('JWT_EXPIRES_IN', '15m')
  }

  getRefershTokenSecret(): string {
    return this.get<string>('REFRESH_TOKEN_SECRET', this.getJwtSecret())
  }

  getRestTokenExpireAt(): string {
    return this.get<string>('RESET_TOKEN_EXPIRES_IN', '10m')
  }

  getDbSync(): boolean {
    return this.getBoolean('DB_SYNCHRONIZE', false)
  }

  getRedisUrl(): string {
    return this.get<string>('REDIS_URL', 'redis://localhost:6379')
  }

  getS3Region(): string {
    return this.get('S3_REGION', 'us-east-1')
  }

  getS3BucketName(): string {
    return this.get('S3_BUCKET_NAME', 'test-bucket')
  }

  getS3AccessKeyId(): string {
    return this.get('S3_ACCESS_KEY', '')
  }

  getS3SecretAccessKey(): string {
    return this.get('S3_SECRET_KEY', '')
  }

  getS3_ENDPOINT(): string {
    return this.get('S3_ENDPOINT', 'http://localhost:9000')
  }

  getAdminEmail(): string {
    return this.get<string>('ADMIN_EMAIL', '')
  }

  getAdminFullName(): string {
    return this.get<string>('ADMIN_FULL_NAME', '')
  }

  getAdminPassword(): string {
    return this.get<string>('ADMIN_PASSWORD', '')
  }

}

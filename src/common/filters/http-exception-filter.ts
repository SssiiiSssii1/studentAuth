import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
} from '@nestjs/common'
import { ValidationError } from 'class-validator'
import { FastifyReply, FastifyRequest } from 'fastify'
import { CustomConfigService } from '../config/config.service'
import { DiscordNotificationService } from '../services/discord-notification.service'

interface ErrorResponse {
  statusCode: number
  message: string | string[]
  error: string
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name)

  constructor(
    @Inject(DiscordNotificationService)
    private readonly discordService: DiscordNotificationService,
    @Inject(CustomConfigService)
    private readonly configService: CustomConfigService,
  ) { }

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<FastifyReply>()
    const request = ctx.getRequest<FastifyRequest>()

    const startTime = Date.now()
    const errorResponse = this.createErrorResponse(exception)

    // Enhanced context for Discord notifications
    const enhancedContext = {
      method: request.method,
      url: request.url,
      statusCode: errorResponse.statusCode,
      userId: (request as any).user?.id,
      userRole: (request as any).user?.role,
      requestBody: this.sanitizeRequestBody(request.body),
      requestHeaders: this.sanitizeHeaders(request.headers),
      requestQuery: request.query as Record<string, string>,
      requestParams: request.params as Record<string, string>,
      responseBody: errorResponse,
      stackTrace: exception instanceof Error ? exception.stack : undefined,
      userAgent: request.headers['user-agent'],
      ip: this.getClientIp(request),
      duration: Date.now() - startTime,
      environment: this.configService.getNodeEnv(),
    }

    this.discordService.sendErrorAlert(exception, enhancedContext)

    this.logger.error(
      `[${request.method}] ${request.url} - ${errorResponse.statusCode}`,
      exception instanceof Error ? exception.stack : undefined,
    )

    response.status(errorResponse.statusCode).send(errorResponse)
  }

  private createErrorResponse(exception: unknown): ErrorResponse {
    if (exception instanceof HttpException) {
      return this.handleHttpException(exception)
    }

    if (this.isValidationError(exception)) {
      return this.handleValidationError(exception)
    }

    return this.handleUnknownError()
  }

  private handleHttpException(exception: HttpException): ErrorResponse {
    const response = exception.getResponse()
    const status = exception.getStatus()

    const message =
      typeof response === 'string'
        ? response
        : (response as { message?: string | string[] })?.message || 'An error occurred'

    return this.buildErrorResponse(status, message, HttpStatus[status])
  }

  private handleValidationError(errors: ValidationError[]): ErrorResponse {
    const formattedErrors = this.formatValidationErrors(errors)
    return this.buildErrorResponse(HttpStatus.BAD_REQUEST, formattedErrors, 'Bad Request')
  }

  private handleUnknownError(): ErrorResponse {
    return this.buildErrorResponse(
      HttpStatus.INTERNAL_SERVER_ERROR,
      'Internal server error',
      'Internal Server Error',
    )
  }

  private buildErrorResponse(
    statusCode: number,
    message: string | string[],
    error: string,
  ): ErrorResponse {
    return { statusCode, message, error }
  }

  private isValidationError(exception: unknown): exception is ValidationError[] {
    return Array.isArray(exception) && exception.every(err => err instanceof ValidationError)
  }

  private formatValidationErrors(errors: ValidationError[]): string[] {
    return errors.map(error => Object.values(error.constraints ?? {}).join(', '))
  }

  private sanitizeRequestBody(body: any): any {
    if (!body || typeof body !== 'object') {
      return body
    }

    const sanitized = { ...body }

    // Remove sensitive fields
    const sensitiveFields = [
      'password',
      'token',
      'authorization',
      'auth',
      'secret',
      'key',
      'apikey',
      'api_key',
      'access_token',
      'refresh_token',
      'credential',
      'credentials',
    ]

    const sanitizeObject = (obj: any): any => {
      if (Array.isArray(obj)) {
        return obj.map(item => sanitizeObject(item))
      }

      if (obj && typeof obj === 'object') {
        const sanitizedObj: any = {}
        for (const [key, value] of Object.entries(obj)) {
          if (sensitiveFields.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
            sanitizedObj[key] = '[REDACTED]'
          } else {
            sanitizedObj[key] = sanitizeObject(value)
          }
        }
        return sanitizedObj
      }

      return obj
    }

    return sanitizeObject(sanitized)
  }

  private sanitizeHeaders(headers: any): Record<string, string> {
    if (!headers || typeof headers !== 'object') {
      return {}
    }

    const sanitized: Record<string, string> = {}
    const sensitiveHeaders = [
      'authorization',
      'cookie',
      'x-api-key',
      'x-auth-token',
      'x-access-token',
      'x-refresh-token',
    ]

    for (const [key, value] of Object.entries(headers)) {
      if (sensitiveHeaders.some(header => key.toLowerCase().includes(header.toLowerCase()))) {
        sanitized[key] = '[REDACTED]'
      } else {
        sanitized[key] = String(value)
      }
    }

    return sanitized
  }

  private getClientIp(request: FastifyRequest): string | undefined {
    // Check various headers for client IP
    const forwarded = request.headers['x-forwarded-for'] as string
    const realIp = request.headers['x-real-ip'] as string
    const clientIp = request.headers['x-client-ip'] as string

    if (forwarded) {
      return forwarded.split(',')[0].trim()
    }

    if (realIp) {
      return realIp
    }

    if (clientIp) {
      return clientIp
    }

    return request.ip
  }
}

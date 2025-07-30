import { Injectable, Logger } from '@nestjs/common'
import { CustomConfigService } from '../config'

interface EnhancedErrorContext {
  method?: string
  url?: string
  statusCode?: number
  userId?: string
  userRole?: string
  requestBody?: any
  requestHeaders?: Record<string, string>
  requestQuery?: Record<string, string>
  requestParams?: Record<string, string>
  responseBody?: any
  responseHeaders?: Record<string, string>
  stackTrace?: string
  userAgent?: string
  ip?: string
  duration?: number
  environment?: string
}

@Injectable()
export class DiscordNotificationService {
  private readonly logger = new Logger(DiscordNotificationService.name)
  private readonly webhookUrl: string

  constructor(private readonly configService: CustomConfigService) {
    this.webhookUrl = this.configService.getDiscordWebhookUrl()
    if (!this.webhookUrl) {
      throw new Error('DISCORD_WEBHOOK_URL environment variable is required')
    }
  }

  async sendErrorAlert(error: any, context: EnhancedErrorContext = {}): Promise<void> {
    this.sendToDiscordAsync(error, context).catch(err =>
      this.logger.warn('Discord notification failed:', err),
    )
  }

  private async sendToDiscordAsync(error: any, context: EnhancedErrorContext = {}): Promise<void> {
    try {
      const errorMessage = error?.message || String(error)
      const statusCode = context.statusCode || 500

      // Skip noisy authorization errors
      if (this.shouldSkipError(errorMessage, statusCode, context.url)) {
        return
      }

      // Determine error severity
      const severity = statusCode >= 500 ? 'CRITICAL' : statusCode >= 400 ? 'WARNING' : 'INFO'
      const severityEmoji = statusCode >= 500 ? '🔥' : statusCode >= 400 ? '⚠️' : '🔔'

      // Create main embed
      const embed = {
        title: `${severityEmoji} ${severity} Error - ${this.getErrorTitle(error, statusCode)}`,
        description: this.formatErrorDescription(errorMessage),
        color: statusCode >= 500 ? 15158332 : statusCode >= 400 ? 16776960 : 3447003,
        fields: this.buildErrorFields(context, error),
        timestamp: new Date().toISOString(),
        footer: {
          text: `🎓 Krakenz LMS Backend ${context.environment ? `(${context.environment})` : ''}`,
          icon_url: 'https://cdn-icons-png.flaticon.com/512/2972/2972185.png',
        },
      }

      // Create additional embeds for detailed information
      const additionalEmbeds = this.createAdditionalEmbeds(context, error)

      const payload = {
        embeds: [embed, ...additionalEmbeds],
      }

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        this.logger.warn(`Failed to send Discord notification: ${response.status}`)
      }
    } catch (notificationError) {
      // Never let Discord notifications break the application
      this.logger.warn('Failed to send Discord notification:', notificationError)
    }
  }

  private getErrorTitle(error: any, statusCode: number): string {
    if (error?.name) {
      return error.name
    }

    const statusText =
      {
        400: 'Bad Request',
        401: 'Unauthorized',
        403: 'Forbidden',
        404: 'Not Found',
        409: 'Conflict',
        422: 'Unprocessable Entity',
        500: 'Internal Server Error',
        502: 'Bad Gateway',
        503: 'Service Unavailable',
        504: 'Gateway Timeout',
      }[statusCode] || 'Unknown Error'

    return statusText
  }

  private formatErrorDescription(errorMessage: string): string {
    const maxLength = 300
    if (errorMessage.length <= maxLength) {
      return `**${errorMessage}**`
    }
    return `**${errorMessage.substring(0, maxLength)}...**`
  }

  private buildErrorFields(context: EnhancedErrorContext, error: any): any[] {
    const fields: any[] = []

    // Request Information
    if (context.method || context.url) {
      fields.push({
        name: '🌐 Request Details',
        value: `\`${context.method || 'UNKNOWN'}\` \`${context.url || 'N/A'}\``,
        inline: false,
      })
    }

    // Status and timing
    const statusValue = context.statusCode ? `\`${context.statusCode}\`` : '`500`'
    const durationValue = context.duration ? ` (${context.duration}ms)` : ''
    fields.push({
      name: '📈 Status',
      value: statusValue + durationValue,
      inline: true,
    })

    // Timestamp
    fields.push({
      name: '⏰ Time',
      value: new Date().toLocaleString('en-US', {
        timeZone: 'UTC',
        hour12: false,
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      inline: true,
    })

    // User Information
    if (context.userId) {
      fields.push({
        name: '👤 User',
        value: `\`${context.userId}\`${context.userRole ? ` (${context.userRole})` : ''}`,
        inline: true,
      })
    }

    // Client Information
    if (context.ip || context.userAgent) {
      const clientInfo: string[] = []
      if (context.ip) clientInfo.push(`IP: \`${context.ip}\``)
      if (context.userAgent)
        clientInfo.push(`UA: \`${this.truncateString(context.userAgent, 50)}\``)

      fields.push({
        name: '🖥️ Client',
        value: clientInfo.join('\n'),
        inline: true,
      })
    }

    return fields
  }

  private createAdditionalEmbeds(context: EnhancedErrorContext, error: any): any[] {
    const embeds: any[] = []

    // Request Details Embed
    if (context.requestBody || context.requestQuery || context.requestParams) {
      const requestEmbed = {
        title: '📋 Request Details',
        color: 3447003, // Blue
        fields: [] as any[],
        timestamp: new Date().toISOString(),
      }

      if (context.requestQuery && Object.keys(context.requestQuery).length > 0) {
        requestEmbed.fields.push({
          name: '🔍 Query Parameters',
          value: this.formatObjectAsCodeBlock(context.requestQuery),
          inline: false,
        })
      }

      if (context.requestParams && Object.keys(context.requestParams).length > 0) {
        requestEmbed.fields.push({
          name: '📍 Route Parameters',
          value: this.formatObjectAsCodeBlock(context.requestParams),
          inline: false,
        })
      }

      if (context.requestBody) {
        requestEmbed.fields.push({
          name: '📦 Request Body',
          value: this.formatObjectAsCodeBlock(context.requestBody, 800),
          inline: false,
        })
      }

      if (requestEmbed.fields.length > 0) {
        embeds.push(requestEmbed)
      }
    }

    // Response Details Embed
    if (context.responseBody) {
      const responseEmbed = {
        title: '📤 Response Details',
        color: 16776960, // Yellow
        fields: [
          {
            name: '📋 Response Body',
            value: this.formatObjectAsCodeBlock(context.responseBody, 800),
            inline: false,
          },
        ],
        timestamp: new Date().toISOString(),
      }
      embeds.push(responseEmbed)
    }

    // Stack Trace Embed (only for server errors)
    if (context.stackTrace && context.statusCode && context.statusCode >= 500) {
      const stackEmbed = {
        title: '🐛 Stack Trace',
        color: 15158332, // Red
        fields: [
          {
            name: '📝 Error Stack',
            value: this.formatStackTrace(context.stackTrace),
            inline: false,
          },
        ],
        timestamp: new Date().toISOString(),
      }
      embeds.push(stackEmbed)
    }

    return embeds
  }

  private formatObjectAsCodeBlock(obj: any, maxLength = 500): string {
    if (!obj) return '`No data`'

    try {
      let formatted = JSON.stringify(obj, null, 2)
      if (formatted.length > maxLength) {
        formatted = formatted.substring(0, maxLength) + '...'
      }
      return `\`\`\`json\n${formatted}\n\`\`\``
    } catch (e) {
      return `\`\`\`\n${String(obj).substring(0, maxLength)}${String(obj).length > maxLength ? '...' : ''}\n\`\`\``
    }
  }

  private formatStackTrace(stackTrace: string): string {
    const lines = stackTrace.split('\n')
    const relevantLines = lines.slice(0, 8) // First 8 lines
    const formatted = relevantLines.join('\n')

    if (formatted.length > 900) {
      return `\`\`\`\n${formatted.substring(0, 900)}...\n\`\`\``
    }
    return `\`\`\`\n${formatted}\n\`\`\``
  }

  private truncateString(str: string, maxLength: number): string {
    if (str.length <= maxLength) return str
    return str.substring(0, maxLength) + '...'
  }

  private shouldSkipError(errorMessage: string, statusCode: number, url?: string): boolean {
    // Skip common auth errors that are just noise
    const authErrorPatterns = [
      'Authorization header is required',
      'Invalid or expired authentication token',
      'Authentication failed',
      'Provider token is required',
      'Provider not found',
      'Invalid provider credentials',
      'TOKEN_EXPIRED',
      'INVALID_TOKEN',
      'TOKEN_REVOKED',
      'AUTH_FAILED',
    ]

    // Skip 401 and 403 errors (authorization/authentication)
    if (statusCode === 401 || statusCode === 403) {
      return true
    }

    // Skip if error message matches auth patterns
    const lowerMessage = errorMessage.toLowerCase()
    return authErrorPatterns.some(pattern => lowerMessage.includes(pattern.toLowerCase()))
  }
}

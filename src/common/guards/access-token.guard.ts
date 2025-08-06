import { ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { AuthGuard } from '@nestjs/passport'
import { ExtractJwt } from 'passport-jwt'
import { IS_PUBLIC_KEY } from '../decorators/Public.decorator'

@Injectable()
export class AccessTokenGuard extends AuthGuard('jwt') {
    private readonly logger = new Logger(AccessTokenGuard.name)

    constructor(private reflector: Reflector) {
        super()
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ])
        if (isPublic) return true

        const request = context.switchToHttp().getRequest()
        const token = ExtractJwt.fromAuthHeaderAsBearerToken()(request) || request.cookies?.accessToken

        if (!token) {
            this.logger.warn('Access token is missing')
            throw new UnauthorizedException('Access token is missing')
        }

        try {
            const result = await super.canActivate(context)
            return result as boolean
        } catch (error: any) {
            this.logger.error('Authentication failed', error?.message)
            throw new UnauthorizedException(error?.message || 'Authentication failed')
        }
    }
}

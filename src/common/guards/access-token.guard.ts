import { Injectable, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/Public.decorator';
import { Reflector } from '@nestjs/core';
import { ExtractJwt } from 'passport-jwt';

@Injectable()
export class AccessTokenGuard extends AuthGuard('jwt') {
    private readonly logger = new Logger(AccessTokenGuard.name);

    constructor(private reflector: Reflector) {
        super();
    }

    handleRequest(err: any, user: any, info: any) {
        this.logger.debug('Handling auth request:', {
            hasError: !!err,
            hasUser: !!user,
            errorMessage: err?.message,
            infoMessage: info?.message
        });

        if (err || !user) {
            this.logger.error('Auth error:', { error: err?.message, info: info?.message });
            throw err || new UnauthorizedException('Invalid or missing access token');
        }

        this.logger.debug('Auth successful, user:', user);
        return user;
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (isPublic) {
            this.logger.debug('Endpoint is public, skipping auth');
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const token = ExtractJwt.fromAuthHeaderAsBearerToken()(request) || request.cookies?.access_token;

        if (!token) {
            this.logger.error('No token found in request');
            throw new UnauthorizedException('Access token is missing');
        }

        this.logger.debug('Token found, attempting to validate');

        try {
            const result = (await super.canActivate(context)) as boolean;

            if (!result) {
                this.logger.error('Token validation failed');
                throw new UnauthorizedException('Invalid access token');
            }

            if (!request.user) {
                this.logger.error('No user data found after validation');
                throw new UnauthorizedException('User data not found in token');
            }

            this.logger.debug('Token validation successful');
            return true;
        } catch (error) {
            this.logger.error('Token validation error:', error);
            throw error;
        }
    }
}

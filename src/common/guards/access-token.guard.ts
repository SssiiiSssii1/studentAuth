import { Injectable, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ExtractJwt } from 'passport-jwt';
import { IS_PUBLIC_KEY } from '../decorators/Public.decorator';
import { Reflector } from '@nestjs/core';

@Injectable()
export class AccessTokenGuard extends AuthGuard('jwt') {
   
    constructor(private reflector: Reflector) {
        super();
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) return true;

        const request = context.switchToHttp().getRequest();

        // Log cookies and headers for debugging
        const token = ExtractJwt.fromAuthHeaderAsBearerToken()(request) || request.cookies?.accessToken;

        if (!token) {
            throw new UnauthorizedException('Access token is missing');
        }

        try {
            const result = await super.canActivate(context);
          
            return result as boolean;
        } catch (error: any) {

            throw new UnauthorizedException(error?.message || 'Authentication failed');
        }
    }
}
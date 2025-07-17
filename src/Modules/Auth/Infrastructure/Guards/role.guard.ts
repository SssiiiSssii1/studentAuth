import {
    CanActivate,
    ExecutionContext,
    Injectable,
    ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEYS } from '../Decorators/role.decorator';
import { Role } from '../../Domain/Enums/role.enum';
import { IJWTPayload } from '../../Domain/Interfaces/jwtPayload.interface';
@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {

        const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEYS, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }


        const request = context.switchToHttp().getRequest();
        const user = request.user as IJWTPayload;

        if (!requiredRoles.includes(user.role)) {
            throw new ForbiddenException('You do not have permission to access this resource.');
        }

        return true;
    }
}

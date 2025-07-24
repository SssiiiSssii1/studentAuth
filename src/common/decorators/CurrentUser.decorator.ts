import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { TokenPayloadDto } from '../types/token.type';

const GetUserParam = (field?: keyof TokenPayloadDto) => createParamDecorator(
  (data: unknown, context: ExecutionContext) => {
    const req: { user: TokenPayloadDto } = context.switchToHttp().getRequest();
    if (field) return req.user[field];
    return req.user;
  },
);

const GetRefreshTokenParam = createParamDecorator(
  (data: unknown, context: ExecutionContext) => {
    const req: { refreshToken: string } = context.switchToHttp().getRequest();
    return req.refreshToken;
  },
);

export const GetCurrentUser = GetUserParam();
export const GetCurrentUserId = GetUserParam('sub');
export const GetRefreshToken = GetRefreshTokenParam;

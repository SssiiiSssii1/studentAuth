import { Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { Request } from 'express'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { CustomConfigService } from '../config/config.service'
import { TokenPayload } from '../types/token.type'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private customConfigService: CustomConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (req: Request) => {
          const token = req?.cookies?.accessToken;
      
          return token || null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: customConfigService.getJwtSecret(),
      passReqToCallback: true,
    })
  }

  async validate(request: Request, payload: TokenPayload) {
    return {
      id: payload.sub,
      ...payload,
    }
  }
}
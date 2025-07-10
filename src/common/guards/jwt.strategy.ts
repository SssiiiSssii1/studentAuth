import { Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { CustomConfigService } from '../config/config.service'
import { TokenPayloadDto } from '../types/token.type'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private customConfigService: CustomConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: customConfigService.getJwtSecret(),
    })
  }

  async validate(payload: TokenPayloadDto) {
    return { id: payload.sub, ...payload }
  }
}

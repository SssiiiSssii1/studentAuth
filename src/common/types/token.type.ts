import { Role } from "../enums/role.enum"

export enum TokenType {
  ACCESS = 'access',
  REFRESH = 'refresh',
  PASSWORD_RESET = 'password_reset'
}

// Deprecated: Use Role enum instead of UserType

export interface TokenPayload {
  sub: string
  email: string
  name: string
  role: Role
  type: TokenType
}

export class TokenPayloadDto {
  sub: string
  email: string
  name: string
  role: Role
  type: TokenType
}

export interface RefreshTokenPayloadDto {
  sub: string
  email: string
  name: string
  role: Role
  type: TokenType
  token: string
}


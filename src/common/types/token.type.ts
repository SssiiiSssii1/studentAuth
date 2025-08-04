import { Role } from "../enums/role.enum"

export enum TokenType {
  ACCESS = 'access',
  REFRESH = 'refresh',
  PASSWORD_RESET = 'password_reset'
}

export enum UserType {
  ADMIN = 'admin',
  INSTRUCTOR = 'instructor',
  STUDENT = 'student',
  MODERATOR = 'moderator'
}

export interface TokenPayload {
  sub: string
  email: string
  name: string
  userType: Role
  type: TokenType
}

export class TokenPayloadDto {
  sub: string
  email: string
  name: string
  userType: UserType
  type: TokenType
}

export interface RefreshTokenPayloadDto {
  sub: string
  email: string
  name: string
  userType: UserType
  type: TokenType
  token: string
}


export class TokenPayloadDto {
  sub: string
  email: string
  role: string
  type?: string
  first_name_en?: string
  last_name_en?: string
}
export interface RefreshTokenPayloadDto {
  // User Id
  sub: string
  email: string
  role: string
  type?: string
  first_name_en?: string
  last_name_en?: string
  token: string
}


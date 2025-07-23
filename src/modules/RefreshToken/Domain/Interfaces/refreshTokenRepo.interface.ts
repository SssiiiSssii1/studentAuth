import { IRefreshToken } from "./refreshToken.interface";

export interface IRefreshTokenRepo {
    save(token: IRefreshToken): Promise<IRefreshToken>;
    findByToken(token: string): Promise<IRefreshToken | null>;
    revoke(token: string): Promise<void>;
}

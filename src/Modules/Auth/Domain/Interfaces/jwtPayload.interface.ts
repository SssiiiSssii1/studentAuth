import { Role } from "../Enums/role.enum";

export interface IJWTPayload {
    sub: number,
    email: string,
    role: Role,
    exp?: number
}
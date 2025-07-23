import { Role } from "../../../Auth/Domain/Enums/role.enum"

export interface IAdmin {
    email: string,
    password: string
    id?: number,
    role: Role
}
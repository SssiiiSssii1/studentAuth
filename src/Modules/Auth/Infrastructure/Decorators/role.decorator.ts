import { SetMetadata } from "@nestjs/common"
import { Role } from "../../Domain/Enums/role.enum"

export const ROLES_KEYS = 'roles'
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEYS, roles);
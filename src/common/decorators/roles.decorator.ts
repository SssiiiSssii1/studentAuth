import { Role } from '@common/enums'
import { ROLES_KEY } from '@common/guards/roles.guard'
import { SetMetadata } from '@nestjs/common'

export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles)

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEmail, IsEnum } from 'class-validator';
import { AbstractFilter } from '../../../common/abstract/abstract.filter';
import { AdminEntity } from '../Domian/Entities/admin.entity';
import { Role } from '../../Auth/Domain/Enums/role.enum';
import { FindManyOptions, ILike } from 'typeorm';

export class AdminFilterDto extends AbstractFilter<AdminEntity> {
  @ApiPropertyOptional({
    description: 'Filter by email',
    example: 'admin@example.com'
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Filter by full name (partial match)',
    example: 'John Doe'
  })
  @IsOptional()
  fullName?: string;

  @ApiPropertyOptional({
    description: 'Filter by role',
    enum: Role,
    example: Role.ADMIN
  })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  constructor(partial: Partial<AdminFilterDto>) {
    super(partial);
    Object.assign(this, partial);
  }

  toWhereClause(): FindManyOptions<AdminEntity>['where'] {
    const baseWhere = super.toWhereClause();
    const adminWhere: any = { ...baseWhere };

    if (this.email) {
      adminWhere.email = ILike(`%${this.email}%`);
    }

    if (this.fullName) {
      adminWhere.fullName = ILike(`%${this.fullName}%`);
    }

    if (this.role) {
      adminWhere.role = this.role;
    }

    return adminWhere;
  }
} 
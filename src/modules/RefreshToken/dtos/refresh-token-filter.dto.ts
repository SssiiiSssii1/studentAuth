import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsBoolean, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';
import { AbstractFilter } from '../../../common/abstract/abstract.filter';
import { RefreshTokenEntity } from '../Domain/Enities/refreshToken.enitiy';
import { FindManyOptions, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';

export class RefreshTokenFilterDto extends AbstractFilter<RefreshTokenEntity> {
  @ApiPropertyOptional({
    description: 'Filter by admin ID',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsOptional()
  adminId?: string;

  @ApiPropertyOptional({
    description: 'Filter by revocation status',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  is_revoked?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by expiration date (start)',
    type: String,
    format: 'date-time'
  })
  @IsOptional()
  @IsDateString()
  expires_at_start?: string;

  @ApiPropertyOptional({
    description: 'Filter by expiration date (end)',
    type: String,
    format: 'date-time'
  })
  @IsOptional()
  @IsDateString()
  expires_at_end?: string;

  constructor(partial: Partial<RefreshTokenFilterDto>) {
    super(partial);
    Object.assign(this, partial);
  }

  toWhereClause(): FindManyOptions<RefreshTokenEntity>['where'] {
    const baseWhere = super.toWhereClause();
    const tokenWhere: any = { ...baseWhere };

    if (this.adminId) {
      tokenWhere.admin = { id: this.adminId };
    }

    if (this.is_revoked !== undefined) {
      tokenWhere.is_revoked = this.is_revoked;
    }

    if (this.expires_at_start && this.expires_at_end) {
      tokenWhere.expires_at = {
        $gte: new Date(this.expires_at_start),
        $lte: new Date(this.expires_at_end)
      };
    } else if (this.expires_at_start) {
      tokenWhere.expires_at = MoreThanOrEqual(new Date(this.expires_at_start));
    } else if (this.expires_at_end) {
      tokenWhere.expires_at = LessThanOrEqual(new Date(this.expires_at_end));
    }

    return tokenWhere;
  }
} 
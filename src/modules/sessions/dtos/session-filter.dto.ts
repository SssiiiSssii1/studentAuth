import { AbstractFilter } from '@common/abstract'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator'

export class SessionFilterDto extends AbstractFilter<any> {
  @ApiPropertyOptional({
    example: 'Blender',
    description: 'Search in session title',
  })
  @IsOptional()
  @IsString()
  title_search?: string

  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'Filter by program ID',
  })
  @IsOptional()
  @IsUUID()
  program_id?: string

  @ApiPropertyOptional({
    example: 1,
    description: 'Filter by minimum session number',
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  session_number_min?: number

  @ApiPropertyOptional({
    example: 10,
    description: 'Filter by maximum session number',
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  session_number_max?: number

  constructor(partial: Partial<SessionFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }
}

import { AbstractFilter } from '@common/abstract'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'

export class InstructorFilterDto extends AbstractFilter<any> {
  @ApiPropertyOptional({
    example: 'John',
    description: 'Search in instructor name',
  })
  @IsOptional()
  @IsString()
  name_search?: string

  @ApiPropertyOptional({
    example: 'john.smith@example.com',
    description: 'Search in instructor email',
  })
  @IsOptional()
  @IsString()
  email_search?: string

  constructor(partial: Partial<InstructorFilterDto>) {
    super(partial)
    Object.assign(this, partial)
  }
} 
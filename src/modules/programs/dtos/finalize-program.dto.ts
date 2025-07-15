import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsOptional, IsString, MaxLength } from 'class-validator'

export class FinalizeProgramDto {
  @ApiPropertyOptional({
    example: 'Final review completed, ready for publishing',
    description: 'Optional notes about the finalization',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string
} 
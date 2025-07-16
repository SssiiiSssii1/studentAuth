import { ScheduledProgramStatus } from '@common/enums'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsUUID,
  Max,
  Min,
  ValidateIf,
} from 'class-validator'

export class CreateScheduledProgramDto {
  @ApiProperty({
    example: '2024-01-15T09:00:00Z',
    description: 'Start date and time of the scheduled program',
  })
  @Type(() => Date)
  @IsDate()
  start_date: Date

  @ApiProperty({
    example: '2024-03-15T18:00:00Z',
    description: 'End date and time of the scheduled program',
  })
  @Type(() => Date)
  @IsDate()
  @ValidateIf(o => o.start_date && o.end_date > o.start_date)
  end_date: Date

  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'ID of the base program to schedule',
  })
  @IsUUID()
  program_id: string

  @ApiPropertyOptional({
    example: 15.5,
    description: 'Discount percentage (0-100)',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discount?: number

  @ApiPropertyOptional({
    enum: ScheduledProgramStatus,
    example: ScheduledProgramStatus.DRAFT,
    description: 'Initial status of the scheduled program',
  })
  @IsOptional()
  @IsEnum(ScheduledProgramStatus)
  status?: ScheduledProgramStatus

  @ApiPropertyOptional({
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
    description: 'Array of instructor IDs to assign to the program',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  instructor_ids?: string[]

  @ApiPropertyOptional({
    type: [String],
    example: [
      '123e4567-e89b-12d3-a456-426614174001',
      '123e4567-e89b-12d3-a456-426614174002',
    ],
    description:
      'Array of session IDs to include in this scheduled program. If not provided, all sessions from the program will be included.',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  selected_session_ids?: string[]
}

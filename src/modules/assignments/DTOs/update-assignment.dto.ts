import { IsString, IsDate, IsOptional } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAssDto {
  @ApiPropertyOptional({
    example: 'Updated Final Project Assignment',
    description: 'Title of the assignment',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }: { value: string }) => value?.trim()?.toLowerCase())
  title?: string;

  @ApiPropertyOptional({
    example: 'Updated requirements for the assignment',
    description: 'Specific requirements and criteria for the assignment',
  })
  @IsOptional()
  @IsString()
  requirements?: string;

  @ApiPropertyOptional({
    example: '2024-01-15T23:59:59.000Z',
    description: 'Assignment due date and time',
    type: 'string',
    format: 'date-time',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional({
    example: '2024-01-01T00:00:00.000Z',
    description: 'Assignment start date and time',
    type: 'string',
    format: 'date-time',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;


}

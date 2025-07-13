import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'

export class UpdateInstructorDto {
  @ApiPropertyOptional({
    example: 'John Smith',
    description: 'Full name of the instructor',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  name?: string

  @ApiPropertyOptional({
    example: 'john.smith@example.com',
    description: 'Email address of the instructor',
    maxLength: 255,
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string

  @ApiPropertyOptional({
    example: 'Expert in 3D animation with 10+ years of experience in the industry.',
    description: 'Biography and background of the instructor',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string
} 
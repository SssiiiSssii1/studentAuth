import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'

export class CreateInstructorDto {
  @ApiProperty({
    example: 'John Smith',
    description: 'Full name of the instructor',
    maxLength: 255,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  name: string

  @ApiProperty({
    example: 'john.smith@example.com',
    description: 'Email address of the instructor',
    maxLength: 255,
  })
  @IsEmail()
  @MaxLength(255)
  email: string

  @ApiPropertyOptional({
    example: 'Expert in 3D animation with 10+ years of experience in the industry.',
    description: 'Biography and background of the instructor',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string
} 
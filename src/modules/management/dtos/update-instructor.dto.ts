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

  @ApiPropertyOptional({
    description: 'The instagram url of the instructor',
    example: 'https://www.instagram.com/john_doe'
  })
  @IsString()
  @IsOptional()
  instagram_url?: string

  @ApiPropertyOptional({
    description: 'The facebook url of the instructor',
    example: 'https://www.facebook.com/john_doe'
  })
  @IsString()
  @IsOptional()
  facebook_url?: string

  @ApiPropertyOptional({
    description: 'The twitter url of the instructor',
    example: 'https://www.twitter.com/john_doe'
  })
  @IsString()
  @IsOptional()
  twitter_url?: string

  @ApiPropertyOptional({
    description: 'The dribbble url of the instructor',
    example: 'https://www.dribbble.com/john_doe'
  })
  @IsString()
  @IsOptional()
  dribbble_url?: string

  @ApiPropertyOptional({
    description: 'The behance url of the instructor',
    example: 'https://www.behance.net/john_doe'
  })
  @IsString()
  @IsOptional()
  behance_url?: string

  @ApiPropertyOptional({
    description: 'The artstation url of the instructor',
    example: 'https://www.artstation.com/john_doe'
  })
  @IsString()
  @IsOptional()
  artstation_url?: string
}
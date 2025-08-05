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

  
  @IsString()
  @IsOptional()
  @ApiProperty({
      description: 'The instagram url of the instructor',
      example: 'https://www.instagram.com/john_doe'
  })
  instagram_url: string

  @IsString()
  @IsOptional()
  @ApiProperty({
      description: 'The facebook url of the instructor',
      example: 'https://www.facebook.com/john_doe'
  })
  facebook_url: string

  @IsString()
  @IsOptional()
  @ApiProperty({
      description: 'The twitter url of the instructor',
      example: 'https://www.twitter.com/john_doe'
  })
  twitter_url: string

  @IsString()
  @IsOptional()
  @ApiProperty({
      description: 'The dribbble url of the instructor',
      example: 'https://www.dribbble.com/john_doe'
  })
  dribbble_url: string
  
  @IsString()
  @IsOptional()
  @ApiProperty({
      description: 'The behance url of the instructor',
      example: 'https://www.behance.net/john_doe'
  })
  behance_url: string
  
  @IsString()
  @IsOptional()
  @ApiProperty({
      description: 'The artstation url of the instructor',
      example: 'https://www.artstation.com/john_doe'
  })
  artstation_url: string
} 
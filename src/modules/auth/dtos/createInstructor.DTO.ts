import { ApiProperty } from "@nestjs/swagger";
import { Role } from "@src/common";
import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateInstructorDTO {

    @IsString()
    @IsNotEmpty()
    @IsEmail()
    @ApiProperty({
        description: 'The email of the instructor',
        example: 'instructor@example.com'
    })
    email: string

    @IsString()
    @IsNotEmpty()
    @ApiProperty({
        description: 'The name of the instructor',
        example: 'John Doe'
    })
    name: string

   
    @IsString()
    @IsNotEmpty()
    @ApiProperty({
        description: 'The bio of the instructor',
        example: 'I am a software engineer'
    })
    bio: string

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

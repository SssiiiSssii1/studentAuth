import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator'

export class CreateStudentDto {
    @ApiProperty({
        example: 'Ahmed',
        description: 'First name of the student',
        maxLength: 255,
    })
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    first_name: string

    @ApiProperty({
        example: 'Mohamed',
        description: 'Last name of the student',
        maxLength: 255,
    })
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    last_name: string

    @ApiProperty({
        example: 'ahmed.mohamed@example.com',
        description: 'Email address of the student',
        maxLength: 255,
    })
    @IsEmail()
    @MaxLength(255)
    email: string

    @ApiProperty({
        example: 'SecurePassword123!',
        description: 'Password for the student account',
        maxLength: 255,
        minLength: 8,
    })
    @IsString()
    @MinLength(8)
    @MaxLength(255)
    password: string
}

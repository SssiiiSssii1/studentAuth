import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsString, MaxLength, MinLength, Matches } from 'class-validator'

export class StudentSignupDto {
    @ApiProperty({
        example: 'Ahmed Mohamed',
        description: 'Full name of the student',
        maxLength: 255,
    })
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    name: string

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
        description: 'Password for the student account (min 8 chars, must contain uppercase, lowercase, number, and special char)',
        maxLength: 255,
        minLength: 8,
    })
    @IsString()
    @MinLength(8)
    @MaxLength(255)
    @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
        message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    })
    password: string

    @ApiProperty({
        example: 'SecurePassword123!',
        description: 'Confirm password (must match password)',
        maxLength: 255,
        minLength: 8,
    })
    @IsString()
    @MinLength(8)
    @MaxLength(255)
    confirmPassword: string
}

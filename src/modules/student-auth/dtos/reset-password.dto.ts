import { ApiProperty } from '@nestjs/swagger'
import { IsString, MinLength } from 'class-validator'

export class StudentRequestPasswordResetDto {
    @ApiProperty({
        example: 'ahmed.mohamed@example.com',
        description: 'Email address to send password reset OTP',
    })
    email: string
}

export class StudentResetPasswordDto {
    @ApiProperty({
        example: 'NewPassword123!',
        description: 'New password',
        minLength: 8,
    })
    @IsString()
    @MinLength(8)
    newPassword: string

    @ApiProperty({
        example: 'NewPassword123!',
        description: 'Confirm new password',
        minLength: 8,
    })
    @IsString()
    @MinLength(8)
    confirmNewPassword: string
}

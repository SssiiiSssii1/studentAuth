import { ApiProperty } from '@nestjs/swagger'
import { IsString, MinLength } from 'class-validator'

export class StudentChangePasswordDto {
    @ApiProperty({
        example: 'OldPassword123!',
        description: 'Current password',
        minLength: 8,
    })
    @IsString()
    @MinLength(8)
    oldPassword: string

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

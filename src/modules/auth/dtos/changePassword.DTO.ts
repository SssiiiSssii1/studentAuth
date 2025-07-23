import { ApiProperty } from '@nestjs/swagger'
import { IsString, MinLength } from 'class-validator'
export class ChangePassword {

    @ApiProperty({ example: "12345678", minLength: 8 })
    @IsString()
    @MinLength(8)
    oldPass: string

    @ApiProperty({ example: "12345678", minLength: 8 })
    @IsString()
    @MinLength(8)
    newPass: string

    @ApiProperty({ example: "12345678", minLength: 8 })
    @IsString()
    @MinLength(8)
    confirmNewPass: string
}
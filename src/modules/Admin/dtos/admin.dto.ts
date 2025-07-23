import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsString, MinLength } from "class-validator"

export class AdminDto {
    @ApiProperty({ example: "sisi@gmail.com" })
    @IsEmail()
    email: string

    @ApiProperty({ example: "12345678", minLength: 8 })
    @IsString()
    @MinLength(8)
    password: string
}
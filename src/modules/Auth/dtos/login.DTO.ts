import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MinLength } from "class-validator";


export class LoginDTO {

    @ApiProperty({ example: "sisi@mail.com"})
    @IsEmail()
    email: string;

    @ApiProperty({ example: "12345678", minLength: 8 })
    @IsString()
    @MinLength(8)
    password: string;

}
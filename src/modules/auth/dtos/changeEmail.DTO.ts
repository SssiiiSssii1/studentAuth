import { ApiProperty } from "@nestjs/swagger";
import { IsEmail } from "class-validator";
export class ChangeEmailDTO {

    @ApiProperty({ example: "sisi@gmail.com" })
    @IsEmail()
    newEmail: string;

    @ApiProperty({ example: "sisi@gmail.com" })
    @IsEmail()
    confirmNewEmail: string;

}
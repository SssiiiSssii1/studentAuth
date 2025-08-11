import { ApiProperty } from "@nestjs/swagger";
import { IsEmail } from "class-validator";
export class ChangeEmailDTO {

    @ApiProperty({ example: "admin@krakenz.com" })
    @IsEmail()
    newEmail: string;

    @ApiProperty({ example: "admin@krakenz.com" })
    @IsEmail()
    confirmNewEmail: string;

}
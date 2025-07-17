import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

export class ForgetPasswordDTO {

    @ApiProperty({ example: "12345678", minLength: 8 })
    @IsString()
    newPassword: string;

    @ApiProperty({ example: "12345678", minLength: 8 })
    @IsString()
    confirmNewPassword: string;
}
import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength,IsNotEmpty } from 'class-validator';


export class AcceptInstructorInvitationDto {
    @ApiProperty({
        example: 'StrongP@ssw0rd',
        description: 'New password for the instructor account'
    })
    @IsString()
    @MinLength(8)
    password: string;

    @ApiProperty({
        example: 'StrongP@ssw0rd',
        description: 'Confirm the new password'
    })
    @IsString()
    @IsNotEmpty()
     confirmPassword: string;
} 
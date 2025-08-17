import { ApiProperty } from '@nestjs/swagger'
import { IsString, IsNotEmpty } from 'class-validator'

export class GoogleCallbackDto {
    @ApiProperty({
        example: '4/0AfJohXn...',
        description: 'Authorization code from Google OAuth',
        required: true,
    })
    @IsString()
    @IsNotEmpty()
    code: string

    @ApiProperty({
        example: 'http://localhost:3000/callback',
        description: 'Redirect URI used in OAuth flow',
        required: true,
    })
    @IsString()
    @IsNotEmpty()
    redirect_uri: string
}

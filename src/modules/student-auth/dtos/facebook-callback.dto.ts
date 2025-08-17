import { ApiProperty } from '@nestjs/swagger'
import { IsString, IsNotEmpty } from 'class-validator'

export class FacebookCallbackDto {
    @ApiProperty({
        example: 'AQBx...',
        description: 'Authorization code from Facebook OAuth',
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

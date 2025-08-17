import { ApiProperty } from '@nestjs/swagger'

export class SocialUserDto {
    @ApiProperty({
        example: '123456789',
        description: 'Social provider user ID',
    })
    id: string

    @ApiProperty({
        example: 'ahmed.mohamed@gmail.com',
        description: 'User email from social provider',
    })
    email: string

    @ApiProperty({
        example: 'Ahmed Mohamed',
        description: 'User full name from social provider',
    })
    name: string

    @ApiProperty({
        example: 'google',
        description: 'Social provider (google or facebook)',
        enum: ['google', 'facebook'],
    })
    provider: 'google' | 'facebook'

    @ApiProperty({
        example: 'https://lh3.googleusercontent.com/a/...',
        description: 'User profile picture URL',
        required: false,
    })
    picture?: string
}

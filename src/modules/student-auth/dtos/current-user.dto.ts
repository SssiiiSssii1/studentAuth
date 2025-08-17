import { ApiProperty } from '@nestjs/swagger'

export class StudentCurrentUserDto {
    @ApiProperty({
        example: 'uuid-123',
        description: 'Unique identifier for the student',
    })
    id: string

    @ApiProperty({
        example: 'Ahmed Mohamed',
        description: 'Full name of the student',
    })
    fullName: string

    @ApiProperty({
        example: 'ahmed.mohamed@example.com',
        description: 'Email address of the student',
    })
    email: string

    @ApiProperty({
        example: 'student',
        description: 'Role of the user',
    })
    role: string

    @ApiProperty({
        example: true,
        description: 'Whether the email is verified',
    })
    emailVerified: boolean
}

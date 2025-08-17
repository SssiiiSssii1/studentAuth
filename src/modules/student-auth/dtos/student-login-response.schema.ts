import { ApiProperty } from '@nestjs/swagger'
import { Role } from '@common/enums'

/**
 * Schema class for Swagger documentation of Student LoginResponse
 */
export class StudentLoginResponseSchema {
    @ApiProperty({
        description: 'Student information and access token',
        type: 'object',
        properties: {
            id: {
                type: 'string',
                example: '123e4567-e89b-12d3-a456-426614174000',
                description: 'Student unique identifier'
            },
            email: {
                type: 'string',
                example: 'student@example.com',
                description: 'Student email address'
            },
            fullName: {
                type: 'string',
                example: 'Ahmed Mohamed',
                description: 'Student full name'
            },
            role: {
                type: 'string',
                enum: [Role.STUDENT],
                example: Role.STUDENT,
                description: 'Student role'
            },
            accessToken: {
                type: 'string',
                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                description: 'JWT access token'
            }
        }
    })
    user: {
        id: string
        email: string
        fullName: string
        role: string
        accessToken: string
    }
}

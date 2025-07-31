import { EmailField, PasswordField } from '@common/smart-docs'

export class AdminDto {
    @EmailField({
        example: "sisi@gmail.com"
    })
    email: string

    @PasswordField({
        example: "12345678",
        minLength: 8
    })
    password: string
}
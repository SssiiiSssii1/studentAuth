import { PasswordField } from '@common/smart-docs'
export class ChangePassword {
    @PasswordField({
        example: "12345678",
        minLength: 8,
        description: 'Current password'
    })
    oldPass: string

    @PasswordField({
        example: "12345678",
        minLength: 8,
        description: 'New password'
    })
    newPass: string

    @PasswordField({
        example: "12345678",
        minLength: 8,
        description: 'Confirm new password'
    })
    confirmNewPass: string
}
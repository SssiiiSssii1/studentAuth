import { ApiPropertyOptions } from '@nestjs/swagger'
import { ValidationOptions } from 'class-validator'

export interface SmartFieldOptions {
  // API Documentation
  example?: any
  description?: string
  required?: boolean

  // Validation
  message?: string
  validationOptions?: ValidationOptions

  // String fields
  minLength?: number
  maxLength?: number

  // Number fields
  min?: number
  max?: number

  // Array fields
  each?: boolean

  // Enum fields
  enum?: any

  // Override any ApiProperty options
  apiPropertyOptions?: Partial<ApiPropertyOptions>
}

export interface EmailFieldOptions extends Omit<SmartFieldOptions, 'example'> {
  example?: string
}

export interface PasswordFieldOptions extends Omit<SmartFieldOptions, 'example' | 'minLength'> {
  example?: string
  minLength?: number
}

export interface UUIDFieldOptions extends Omit<SmartFieldOptions, 'example'> {
  example?: string
  version?: 'all' | '3' | '4' | '5' | '7'
}

export interface NameFieldOptions extends Omit<SmartFieldOptions, 'example' | 'minLength' | 'maxLength'> {
  example?: string
  minLength?: number
  maxLength?: number
}

export interface OptionalFieldOptions extends SmartFieldOptions {
  // Additional options for optional fields
}
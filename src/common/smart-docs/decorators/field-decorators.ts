import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator'
import {
  EmailFieldOptions,
  NameFieldOptions,
  OptionalFieldOptions,
  PasswordFieldOptions,
  SmartFieldOptions,
  UUIDFieldOptions,
} from '../interfaces'

function createSmartFieldDecorator(
  baseValidators: PropertyDecorator[],
  defaultApiPropertyOptions: any,
  additionalValidators?: (options: SmartFieldOptions) => PropertyDecorator[],
) {
  return function (options: SmartFieldOptions = {}) {
    return function (target: any, propertyKey: string | symbol) {
      // Apply base validators
      baseValidators.forEach(validator => validator(target, propertyKey))

      // Apply additional validators based on options
      const extraValidators = additionalValidators ? additionalValidators(options) : []
      extraValidators.forEach(validator => validator(target, propertyKey))

      // Create API property options
      const apiOptions = {
        ...defaultApiPropertyOptions,
        example: options.example ?? defaultApiPropertyOptions.example,
        description: options.description ?? defaultApiPropertyOptions.description,
        required: options.required ?? defaultApiPropertyOptions.required,
        ...options.apiPropertyOptions,
      }

      // Apply ApiProperty decorator
      const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
      ApiDecorator(apiOptions)(target, propertyKey)
    }
  }
}

// Email Field Decorator
export const EmailField = (options: EmailFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    // Apply base validators
    IsEmail({}, { message: options.message ?? 'Must be a valid email address' })(
      target,
      propertyKey,
    )

    // Apply additional validators based on options
    if (options.maxLength) MaxLength(options.maxLength)(target, propertyKey)

    // Create API property options with validation constraints
    const apiOptions: any = {
      example: options.example ?? 'user@example.com',
      description: options.description ?? 'Valid email address',
      format: 'email',
      ...(options.maxLength && { maxLength: options.maxLength }),
      ...options.apiPropertyOptions,
    }

    // Apply ApiProperty decorator
    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

// Password Field Decorator
export const PasswordField = (options: PasswordFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    // Apply base validators
    IsString()(target, propertyKey)

    // Apply additional validators based on options
    const minLength = options.minLength ?? 8
    MinLength(minLength, {
      message: options.message ?? `Password must be at least ${minLength} characters long`,
    })(target, propertyKey)
    if (options.maxLength) MaxLength(options.maxLength)(target, propertyKey)

    // Create API property options with validation constraints
    const apiOptions: any = {
      example: options.example ?? 'StrongP@ssw0rd!',
      description: options.description ?? 'User password',
      format: 'password',
      minLength: minLength,
      ...(options.maxLength && { maxLength: options.maxLength }),
      ...options.apiPropertyOptions,
    }

    // Apply ApiProperty decorator
    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

// Name Field Decorator
export const NameField = (options: NameFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    // Apply base validators
    IsString()(target, propertyKey)

    // Apply additional validators based on options
    const minLength = options.minLength ?? 2
    const maxLength = options.maxLength ?? 255
    MinLength(minLength, {
      message: options.message ?? `Name must be at least ${minLength} characters long`,
    })(target, propertyKey)
    MaxLength(maxLength, {
      message: options.message ?? `Name must not exceed ${maxLength} characters`,
    })(target, propertyKey)

    // Create API property options with validation constraints
    const apiOptions: any = {
      example: options.example ?? 'John Smith',
      description: options.description ?? 'Full name',
      minLength: minLength,
      maxLength: maxLength,
      ...options.apiPropertyOptions,
    }

    // Apply ApiProperty decorator
    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

// UUID Field Decorator
export const UUIDField = (options: UUIDFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    // Apply validators based on options
    const version = options.version ?? 'all'
    IsUUID(version, {
      message: options.message ?? `Must be a valid UUID${version !== 'all' ? ` v${version}` : ''}`,
    })(target, propertyKey)

    // Create API property options
    const apiOptions: any = {
      example: options.example ?? '123e4567-e89b-12d3-a456-426614174000',
      description: options.description ?? 'UUID identifier',
      format: 'uuid',
      ...options.apiPropertyOptions,
    }

    // Apply ApiProperty decorator
    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

// String Field Decorator
export const StringField = (options: SmartFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    // Apply base validators
    IsString()(target, propertyKey)

    // Apply additional validators based on options
    if (options.minLength) MinLength(options.minLength)(target, propertyKey)
    if (options.maxLength) MaxLength(options.maxLength)(target, propertyKey)

    // Create API property options with validation constraints
    const apiOptions: any = {
      example: options.example ?? 'Sample text',
      description: options.description ?? 'Text field',
      ...(options.minLength && { minLength: options.minLength }),
      ...(options.maxLength && { maxLength: options.maxLength }),
      ...options.apiPropertyOptions,
    }

    // Apply ApiProperty decorator
    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

// Optional String Field Decorator
export const OptionalStringField = (options: OptionalFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    // Apply IsOptional first
    IsOptional()(target, propertyKey)

    // Apply string validation only when value is present
    ValidateIf(o => o[propertyKey] !== undefined && o[propertyKey] !== null)(target, propertyKey)
    IsString({ message: options.message ?? 'Must be a string' })(target, propertyKey)

    if (options.minLength) {
      MinLength(options.minLength)(target, propertyKey)
    }
    if (options.maxLength) {
      MaxLength(options.maxLength)(target, propertyKey)
    }

    // API Property
    const apiOptions: any = {
      example: options.example ?? 'Optional text',
      description: options.description ?? 'Optional text field',
      required: false,
      maxLength: options.maxLength,
      minLength: options.minLength,
      ...options.apiPropertyOptions,
    }

    ApiPropertyOptional(apiOptions)(target, propertyKey)
  }
}

// Number Field Decorator
export const NumberField = (options: SmartFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    // Apply base validators
    IsNumber()(target, propertyKey)

    // Apply additional validators based on options
    if (options.min !== undefined) Min(options.min)(target, propertyKey)
    if (options.max !== undefined) Max(options.max)(target, propertyKey)

    // Create API property options with validation constraints
    const apiOptions: any = {
      example: options.example ?? 100,
      description: options.description ?? 'Numeric value',
      type: 'number',
      ...(options.min !== undefined && { minimum: options.min }),
      ...(options.max !== undefined && { maximum: options.max }),
      ...options.apiPropertyOptions,
    }

    // Apply ApiProperty decorator
    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

// Enum Field Decorator
export const EnumField = (enumObject: any, options: SmartFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsEnum(enumObject, {
      message: options.message ?? `Must be one of: ${Object.values(enumObject).join(', ')}`,
    })(target, propertyKey)

    const apiOptions: any = {
      enum: enumObject,
      example: options.example ?? Object.values(enumObject)[0],
      description:
        options.description ?? `Enum value. Options: ${Object.values(enumObject).join(', ')}`,
      ...options.apiPropertyOptions,
    }

    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

// Array Field Decorator
export const ArrayField = (itemType?: any, options: SmartFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsArray({ message: options.message ?? 'Must be an array' })(target, propertyKey)

    const apiOptions: any = {
      type: itemType ? [itemType] : [String],
      example: options.example ?? [],
      description: options.description ?? 'Array of items',
      isArray: true,
      ...options.apiPropertyOptions,
    }

    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

// Optional Boolean Field Decorator
export const OptionalBooleanField = (options: OptionalFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsOptional()(target, propertyKey)
    ValidateIf(o => o[propertyKey] !== undefined && o[propertyKey] !== null)(target, propertyKey)
    IsBoolean({ message: options.message ?? 'Must be a boolean' })(target, propertyKey)

    const apiOptions: any = {
      type: Boolean,
      example: options.example ?? true,
      description: options.description ?? 'Optional boolean field',
      required: false,
      ...options.apiPropertyOptions,
    }

    ApiPropertyOptional(apiOptions)(target, propertyKey)
  }
}

// Optional Number Field Decorator
export const OptionalNumberField = (options: OptionalFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsOptional()(target, propertyKey)
    ValidateIf(o => o[propertyKey] !== undefined && o[propertyKey] !== null)(target, propertyKey)
    IsNumber({}, { message: options.message ?? 'Must be a number' })(target, propertyKey)

    if (options.min !== undefined) {
      Min(options.min)(target, propertyKey)
    }
    if (options.max !== undefined) {
      Max(options.max)(target, propertyKey)
    }

    const apiOptions: any = {
      type: Number,
      example: options.example ?? 100,
      description: options.description ?? 'Optional numeric field',
      required: false,
      minimum: options.min,
      maximum: options.max,
      ...options.apiPropertyOptions,
    }

    ApiPropertyOptional(apiOptions)(target, propertyKey)
  }
}

// Optional Enum Field Decorator
export const OptionalEnumField = (enumObject: any, options: OptionalFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsOptional()(target, propertyKey)
    ValidateIf(o => o[propertyKey] !== undefined && o[propertyKey] !== null)(target, propertyKey)
    IsEnum(enumObject, {
      message: options.message ?? `Must be one of: ${Object.values(enumObject).join(', ')}`,
    })(target, propertyKey)

    const apiOptions: any = {
      enum: enumObject,
      example: options.example ?? Object.values(enumObject)[0],
      description:
        options.description ??
        `Optional enum value. Options: ${Object.values(enumObject).join(', ')}`,
      required: false,
      ...options.apiPropertyOptions,
    }

    ApiPropertyOptional(apiOptions)(target, propertyKey)
  }
}

// Optional UUID Field Decorator
export const OptionalUUIDField = (options: OptionalFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsOptional()(target, propertyKey)
    ValidateIf(o => o[propertyKey] !== undefined && o[propertyKey] !== null)(target, propertyKey)
    const version = (options as any).version ?? 'all'
    IsUUID(version, {
      message: options.message ?? `Must be a valid UUID${version !== 'all' ? ` v${version}` : ''}`,
    })(target, propertyKey)

    const apiOptions: any = {
      example: options.example ?? '123e4567-e89b-12d3-a456-426614174000',
      description: options.description ?? 'Optional UUID identifier',
      format: 'uuid',
      required: false,
      ...options.apiPropertyOptions,
    }

    ApiPropertyOptional(apiOptions)(target, propertyKey)
  }
}

// Optional Email Field Decorator
export const OptionalEmailField = (options: OptionalFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsOptional()(target, propertyKey)
    ValidateIf(o => o[propertyKey] !== undefined && o[propertyKey] !== null)(target, propertyKey)
    IsEmail({}, { message: options.message ?? 'Must be a valid email address' })(
      target,
      propertyKey,
    )

    if (options.maxLength) {
      MaxLength(options.maxLength)(target, propertyKey)
    }

    const apiOptions: any = {
      example: options.example ?? 'user@example.com',
      description: options.description ?? 'Optional email address',
      format: 'email',
      required: false,
      maxLength: options.maxLength,
      ...options.apiPropertyOptions,
    }

    ApiPropertyOptional(apiOptions)(target, propertyKey)
  }
}

// Optional UUID Array Field (common pattern in their codebase)
export const OptionalUUIDArrayField = (options: OptionalFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsOptional()(target, propertyKey)
    IsArray()(target, propertyKey)
    IsUUID('all', { each: true, message: options.message ?? 'Each item must be a valid UUID' })(
      target,
      propertyKey,
    )

    const apiOptions: any = {
      type: [String],
      example: options.example ?? ['123e4567-e89b-12d3-a456-426614174000'],
      description: options.description ?? 'Array of UUID identifiers',
      required: false,
      isArray: true,
      ...options.apiPropertyOptions,
    }

    ApiPropertyOptional(apiOptions)(target, propertyKey)
  }
}

// Date Field Decorators
export const DateField = (options: SmartFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    // Transform and validate date
    Type(() => Date)(target, propertyKey)
    IsDate({ message: options.message ?? 'Must be a valid date-time (ISO8601)' })(
      target,
      propertyKey,
    )

    const apiOptions: any = {
      type: String,
      example: options.example ?? '2024-01-15T09:00:00Z',
      description: options.description ?? 'Date-time in ISO8601 format',
      format: 'date-time',
      ...options.apiPropertyOptions,
    }

    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

export const OptionalDateField = (options: OptionalFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsOptional()(target, propertyKey)
    ValidateIf(o => o[propertyKey] !== undefined && o[propertyKey] !== null)(target, propertyKey)
    Type(() => Date)(target, propertyKey)
    IsDate({ message: options.message ?? 'Must be a valid date-time (ISO8601)' })(
      target,
      propertyKey,
    )

    const apiOptions: any = {
      type: String,
      example: options.example ?? '2024-01-15T09:00:00Z',
      description: options.description ?? 'Optional date-time in ISO8601 format',
      format: 'date-time',
      required: false,
      ...options.apiPropertyOptions,
    }

    ApiPropertyOptional(apiOptions)(target, propertyKey)
  }
}

// Time Field Decorators (HH:mm:ss)
const HH_MM_SS_REGEX = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/

export const TimeField = (options: SmartFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsString()(target, propertyKey)
    Matches(HH_MM_SS_REGEX, {
      message: options.message ?? 'Must be in HH:mm:ss format',
    })(target, propertyKey)

    const apiOptions: any = {
      type: String,
      example: options.example ?? '10:00:00',
      description: options.description ?? 'Time in HH:mm:ss (24h) format',
      format: 'time',
      pattern: HH_MM_SS_REGEX.source,
      ...options.apiPropertyOptions,
    }

    const ApiDecorator = options.required === false ? ApiPropertyOptional : ApiProperty
    ApiDecorator(apiOptions)(target, propertyKey)
  }
}

export const OptionalTimeField = (options: OptionalFieldOptions = {}) => {
  return function (target: any, propertyKey: string | symbol) {
    IsOptional()(target, propertyKey)
    ValidateIf(o => o[propertyKey] !== undefined && o[propertyKey] !== null)(target, propertyKey)
    IsString()(target, propertyKey)
    Matches(HH_MM_SS_REGEX, {
      message: options.message ?? 'Must be in HH:mm:ss format',
    })(target, propertyKey)

    const apiOptions: any = {
      type: String,
      example: options.example ?? '10:00:00',
      description: options.description ?? 'Optional time in HH:mm:ss (24h) format',
      format: 'time',
      required: false,
      pattern: HH_MM_SS_REGEX.source,
      ...options.apiPropertyOptions,
    }

    ApiPropertyOptional(apiOptions)(target, propertyKey)
  }
}

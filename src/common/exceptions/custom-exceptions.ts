import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common'

// Base interface for error context
export interface ErrorContext {
  entity?: string
  operation?: string
  field?: string
  value?: string | number
  userId?: string
  additionalInfo?: Record<string, any>
}

// Standardized error messages
export const ERROR_MESSAGES = {
  // Not Found Errors
  ENTITY_NOT_FOUND: (entity: string, id?: string) =>
    `${entity.toLowerCase()}_not_found${id ? `_with_id_${id}` : ''}`,

  // Validation Errors
  ALREADY_EXISTS: (entity: string, field: string) =>
    `${entity.toLowerCase()}_${field}_already_exists`,

  INVALID_OPERATION: (operation: string, entity: string) =>
    `invalid_${operation}_operation_for_${entity.toLowerCase()}`,

  MISSING_REQUIRED: (field: string) => `${field}_is_required`,

  INVALID_FORMAT: (field: string) => `invalid_${field}_format`,

  // Business Logic Errors
  UNAUTHORIZED_ACCESS: (entity: string, operation: string) =>
    `unauthorized_${operation}_access_to_${entity.toLowerCase()}`,

  BUSINESS_RULE_VIOLATION: (rule: string) => `business_rule_violation_${rule}`,

  DEPENDENCY_NOT_MET: (dependency: string) => `dependency_not_met_${dependency}`,
} as const

export class EntityNotFoundException extends NotFoundException {
  constructor(entity: string, identifier?: string | Record<string, any>, context?: ErrorContext) {
    const message =
      typeof identifier === 'string'
        ? ERROR_MESSAGES.ENTITY_NOT_FOUND(entity, identifier)
        : ERROR_MESSAGES.ENTITY_NOT_FOUND(entity)

    super({
      message,
      entity: entity.toLowerCase(),
      identifier,
      context,
      timestamp: new Date().toISOString(),
    })
  }
}

export class EntityConflictException extends ConflictException {
  constructor(entity: string, field: string, value: string, context?: ErrorContext) {
    super({
      message: ERROR_MESSAGES.ALREADY_EXISTS(entity, field),
      entity: entity.toLowerCase(),
      field,
      value,
      context,
      timestamp: new Date().toISOString(),
    })
  }
}

export class BusinessRuleException extends BadRequestException {
  constructor(rule: string, details?: string, context?: ErrorContext) {
    super({
      message: ERROR_MESSAGES.BUSINESS_RULE_VIOLATION(rule),
      rule,
      details,
      context,
      timestamp: new Date().toISOString(),
    })
  }
}

export class UnauthorizedAccessException extends ForbiddenException {
  constructor(entity: string, operation: string, userId?: string, context?: ErrorContext) {
    super({
      message: ERROR_MESSAGES.UNAUTHORIZED_ACCESS(entity, operation),
      entity: entity.toLowerCase(),
      operation,
      userId,
      context,
      timestamp: new Date().toISOString(),
    })
  }
}

export class ValidationException extends BadRequestException {
  constructor(
    field: string,
    reason: 'required' | 'format' | 'custom',
    customMessage?: string,
    context?: ErrorContext,
  ) {
    const message =
      reason === 'required'
        ? ERROR_MESSAGES.MISSING_REQUIRED(field)
        : reason === 'format'
          ? ERROR_MESSAGES.INVALID_FORMAT(field)
          : customMessage || `validation_failed_${field}`

    super({
      message,
      field,
      reason,
      context,
      timestamp: new Date().toISOString(),
    })
  }
}

export class DependencyException extends BadRequestException {
  constructor(dependency: string, details?: string, context?: ErrorContext) {
    super({
      message: ERROR_MESSAGES.DEPENDENCY_NOT_MET(dependency),
      dependency,
      details,
      context,
      timestamp: new Date().toISOString(),
    })
  }
}

export class ExceptionFactory {
  static notFound(
    entity: string,
    identifier?: string | Record<string, any>,
    context?: ErrorContext,
  ) {
    return new EntityNotFoundException(entity, identifier, context)
  }

  static conflict(entity: string, field: string, value: string, context?: ErrorContext) {
    return new EntityConflictException(entity, field, value, context)
  }

  static businessRule(rule: string, details?: string, context?: ErrorContext) {
    return new BusinessRuleException(rule, details, context)
  }

  static unauthorized(entity: string, operation: string, userId?: string, context?: ErrorContext) {
    return new UnauthorizedAccessException(entity, operation, userId, context)
  }

  static validation(
    field: string,
    reason: 'required' | 'format' | 'custom' = 'custom',
    customMessage?: string,
    context?: ErrorContext,
  ) {
    return new ValidationException(field, reason, customMessage, context)
  }

  static dependency(dependency: string, details?: string, context?: ErrorContext) {
    return new DependencyException(dependency, details, context)
  }
}

export function HandleErrors(entity: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value

    descriptor.value = async function (...args: any[]) {
      try {
        return await method.apply(this, args)
      } catch (error: any) {
        // If it's already our custom exception, re-throw it
        if (
          error instanceof EntityNotFoundException ||
          error instanceof EntityConflictException ||
          error instanceof BusinessRuleException ||
          error instanceof UnauthorizedAccessException ||
          error instanceof ValidationException ||
          error instanceof DependencyException
        ) {
          throw error
        }

        // Handle generic database errors
        if (error?.name === 'QueryFailedError') {
          const errorCode = error.code || error.errno
          if (errorCode === '23505' || errorCode === 1062) {
            throw ExceptionFactory.conflict(entity, 'unique_constraint', 'duplicate_value')
          }
          if (errorCode === '23503' || errorCode === 1452) {
            throw ExceptionFactory.dependency('foreign_key_constraint')
          }

          if (!errorCode) {
            if (error.message?.includes('duplicate key')) {
              throw ExceptionFactory.conflict(entity, 'unique_constraint', 'duplicate_value')
            }
            if (error.message?.includes('foreign key')) {
              throw ExceptionFactory.dependency('foreign_key_constraint')
            }
          }
        }

        // Re-throw unexpected errors
        throw error
      }
    }
  }
}

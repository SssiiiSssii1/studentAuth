import { applyDecorators, HttpStatus, Type } from '@nestjs/common'
import { ApiResponse, ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger'
import { PaginatedResponseDto } from '../../dtos'
// Removed error DTO imports - now using inline schemas to avoid registration issues
import {
  ApiErrorOptions,
  ApiSuccessOptions,
  SmartResponseOptions,
} from '../interfaces/response-options.interface'

// Common error responses that are used across the application - using inline schemas
const COMMON_ERROR_RESPONSES = [
  {
    status: HttpStatus.UNAUTHORIZED,
    description: 'Authentication required',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Unauthorized' },
        error: { type: 'string', example: 'Unauthorized' },
      },
    },
  },
  {
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 403 },
        message: { type: 'string', example: 'Forbidden resource' },
        error: { type: 'string', example: 'Forbidden' },
      },
    },
  },
  {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Internal server error' },
        error: { type: 'string', example: 'Internal Server Error' },
      },
    },
  },
]

const CREATE_UPDATE_ERRORS = [
  {
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation failed',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Validation failed' },
        error: { type: 'string', example: 'Bad Request' },
        errors: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              field: { type: 'string', example: 'title' },
              message: { type: 'string', example: 'Title should not be empty' }
            }
          },
          example: [
            { field: 'title', message: 'Title should not be empty' },
            { field: 'description', message: 'Description must be a string' }
          ]
        }
      }
    }
  },
  {
    status: HttpStatus.CONFLICT,
    description: 'Resource already exists',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 409 },
        message: { type: 'string', example: 'Resource already exists' },
        error: { type: 'string', example: 'Conflict' },
      }
    }
  },
]

const RESOURCE_ERRORS = [
  {
    status: HttpStatus.NOT_FOUND,
    description: 'Resource not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'Resource not found' },
        error: { type: 'string', example: 'Not Found' },
      }
    }
  },
]

const QUERY_ERRORS = [
  {
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid query parameters',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Invalid query parameters' },
        error: { type: 'string', example: 'Bad Request' },
        errors: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              field: { type: 'string', example: 'limit' },
              message: { type: 'string', example: 'Limit must be between 1 and 100' }
            }
          },
          example: [
            { field: 'limit', message: 'Limit must be between 1 and 100' },
            { field: 'page', message: 'Page must be a positive number' }
          ]
        }
      }
    }
  },
]

const PAGINATION_ERRORS = [
  {
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid pagination parameters',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Invalid pagination parameters' },
        error: { type: 'string', example: 'Bad Request' },
        errors: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              field: { type: 'string', example: 'page' },
              message: { type: 'string', example: 'Page must be a positive number' }
            }
          },
          example: [
            { field: 'page', message: 'Page must be a positive number' },
            { field: 'limit', message: 'Limit must be between 1 and 100' }
          ]
        }
      }
    }
  },
]

/**
 * Create contextual error examples based on entity type and operation
 */
function createContextualErrorExamples(entityName: string, operation: string): any {
  const baseExamples: Record<string, Record<string, string>> = {
    create: {
      title: `${entityName} title should not be empty`,
      name: `${entityName} name should not be empty`,
      email: 'Email must be a valid email address',
      password: 'Password must be at least 8 characters long',
    },
    update: {
      title: `${entityName} title should not be empty`,
      name: `${entityName} name should not be empty`,
      id: 'Invalid UUID format',
    },
    pagination: {
      page: 'Page must be a positive number',
      limit: 'Limit must be between 1 and 100',
      sortBy: 'Invalid sort field',
    }
  }

  return baseExamples[operation] || baseExamples.create
}

/**
 * Get contextual error responses based on endpoint characteristics
 */
function getContextualErrors(options: SmartResponseOptions): any[] {
  const errors: any[] = []

  // Determine endpoint type from HTTP method or success status
  const isCreateEndpoint = options.successStatus === HttpStatus.CREATED
  const isUpdateEndpoint = options.successStatus === HttpStatus.OK && !options.isPaginated
  const isQueryEndpoint = options.isPaginated || options.successStatus === HttpStatus.OK
  const isArrayResponse = options.success === Array || (options.success as any)?.name === 'Array'

  if (isCreateEndpoint || isUpdateEndpoint) {
    // Create/Update endpoints get validation and conflict errors
    errors.push(...CREATE_UPDATE_ERRORS)
  }

  if (isUpdateEndpoint || (!isCreateEndpoint && !options.isPaginated && !isArrayResponse)) {
    // Single resource operations get not found errors
    errors.push(...RESOURCE_ERRORS)
  }

  if (isQueryEndpoint && options.isPaginated) {
    // Paginated endpoints get pagination-specific errors
    errors.push(...PAGINATION_ERRORS)
  }

  // For simple array endpoints (like enums), don't add query validation errors
  // They typically don't have complex query parameters

  return errors
}

/**
 * Smart response decorator that automatically documents success and error responses
 */
export function SmartResponse(options: SmartResponseOptions) {
  const decorators: Array<ClassDecorator | MethodDecorator | PropertyDecorator> = []

  // Add success response
  if (options.success) {
    const successStatus = options.successStatus ?? HttpStatus.OK
    const successDescription = options.successDescription ?? 'Successful response'

    if (options.isPaginated) {
      // For paginated responses, wrap in pagination DTO
      decorators.push(
        ApiResponse({
          status: successStatus,
          description: successDescription,
          schema: {
            type: 'object',
            properties: {
              totalCount: {
                type: 'number',
                description: 'Total number of items',
                example: 25,
              },
              pages: {
                type: 'number',
                description: 'Total number of pages',
                example: 3,
              },
              items: {
                type: 'array',
                description: `Array of ${options.success.name}`,
                items: { $ref: `#/components/schemas/${options.success.name}` },
              },
            },
            required: ['totalCount', 'pages', 'items'],
          },
        }),
      )
    } else {
      decorators.push(
        ApiResponse({
          status: successStatus,
          description: successDescription,
          type: options.success,
          isArray: options.isArray,
        }),
      )
    }
  }

  // Add error responses
  if (options.errors && options.errors.length > 0) {
    options.errors.forEach((error: any) => {
      decorators.push(
        ApiResponse({
          status: error.status,
          description: error.description ?? `${error.status} error`,
          schema: error.schema || {
            type: 'object',
            properties: {
              statusCode: { type: 'number', example: error.status },
              message: { type: 'string', example: 'Error occurred' },
              error: { type: 'string', example: 'Error' },
            },
          },
        }),
      )
    })
  }

  // Add common error responses if requested
  if (options.includeCommonErrors !== false) {
    // Always add common errors
    COMMON_ERROR_RESPONSES.forEach((commonError: any) => {
      // Don't duplicate if already specified
      const alreadySpecified = options.errors?.some((e: any) => e.status === commonError.status)
      if (!alreadySpecified) {
        decorators.push(
          ApiResponse({
            status: commonError.status,
            description: commonError.description,
            schema: commonError.schema,
          }),
        )
      }
    })

    // Add context-specific errors based on endpoint type
    const contextErrors = getContextualErrors(options)
    contextErrors.forEach((contextError: any) => {
      // Don't duplicate if already specified
      const alreadySpecified = options.errors?.some((e: any) => e.status === contextError.status) ||
        COMMON_ERROR_RESPONSES.some((e: any) => e.status === contextError.status)
      if (!alreadySpecified) {
        decorators.push(
          ApiResponse({
            status: contextError.status,
            description: contextError.description,
            schema: contextError.schema,
          }),
        )
      }
    })
  }

  return applyDecorators(...decorators)
}

/**
 * Decorator for successful responses
 */
export function ApiSuccess(
  typeOrOptions: Type<any> | ApiSuccessOptions,
  options?: ApiSuccessOptions,
) {
  let finalOptions: ApiSuccessOptions

  if (typeof typeOrOptions === 'function') {
    // First parameter is a Type
    finalOptions = { type: typeOrOptions, ...options }
  } else {
    // First parameter is options
    finalOptions = typeOrOptions
  }

  const status = finalOptions.status ?? HttpStatus.OK
  const description = finalOptions.description ?? 'Successful response'

  if (finalOptions.isPaginated) {
    return ApiResponse({
      status,
      description,
      schema: {
        type: 'object',
        properties: {
          totalCount: {
            type: 'number',
            description: 'Total number of items',
            example: 25,
          },
          pages: {
            type: 'number',
            description: 'Total number of pages',
            example: 3,
          },
          items: {
            type: 'array',
            description: `Array of ${finalOptions.type?.name}`,
            items: { $ref: `#/components/schemas/${finalOptions.type?.name}` },
          },
        },
        required: ['totalCount', 'pages', 'items'],
      },
    })
  }

  return ApiResponse({
    status,
    description,
    type: finalOptions.type,
    isArray: finalOptions.isArray,
  })
}

/**
 * Decorator for error responses
 */
export function ApiError(
  typeOrStatus: Type<any> | HttpStatus,
  statusOrOptions?: HttpStatus | ApiErrorOptions,
  options?: ApiErrorOptions,
) {
  let finalOptions: ApiErrorOptions

  if (typeof typeOrStatus === 'number') {
    // First parameter is status code
    finalOptions = {
      status: typeOrStatus,
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: typeOrStatus },
          message: { type: 'string', example: 'Error occurred' },
          error: { type: 'string', example: 'Error' },
        },
      },
      ...options,
    }
  } else {
    // First parameter is type
    finalOptions = {
      type: typeOrStatus,
      status: statusOrOptions as HttpStatus,
      ...options,
    }
  }

  const description = finalOptions.description ?? `${finalOptions.status} error`

  return ApiResponse({
    status: finalOptions.status,
    description,
    schema: finalOptions.schema || {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: finalOptions.status },
        message: { type: 'string', example: description },
        error: { type: 'string', example: 'Error' },
      },
    },
  })
}

/**
 * Common shortcut decorators for frequent error types - using inline schemas
 */
export const ApiBadRequest = (description?: string) =>
  ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: description ?? 'Bad Request',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: description ?? 'Bad Request' },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })

export const ApiUnauthorized = (description?: string) =>
  ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: description ?? 'Unauthorized',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: description ?? 'Unauthorized' },
        error: { type: 'string', example: 'Unauthorized' },
      },
    },
  })

export const ApiForbidden = (description?: string) =>
  ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: description ?? 'Forbidden',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 403 },
        message: { type: 'string', example: description ?? 'Forbidden' },
        error: { type: 'string', example: 'Forbidden' },
      },
    },
  })

export const ApiNotFound = (description?: string) =>
  ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: description ?? 'Not Found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: description ?? 'Not Found' },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })

export const ApiConflict = (description?: string) =>
  ApiResponse({
    status: HttpStatus.CONFLICT,
    description: description ?? 'Conflict',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 409 },
        message: { type: 'string', example: description ?? 'Conflict' },
        error: { type: 'string', example: 'Conflict' },
      },
    },
  })

/**
 * Decorator that adds all common CRUD operation responses
 */
export function ApiCrudResponses(entityType: Type<any>) {
  return applyDecorators(
    ApiSuccess(entityType),
    ApiBadRequest(),
    ApiUnauthorized(),
    ApiForbidden(),
    ApiNotFound(),
    ApiConflict(),
  )
}

/**
 * Decorator for paginated list responses - uses ApiExtraModels pattern to avoid schema registration issues
 */
export function ApiPaginatedResponse(itemType: Type<any>, description?: string) {
  return applyDecorators(
    ApiExtraModels(PaginatedResponseDto, itemType),
    ApiOkResponse({
      description: description ?? `Paginated list of ${itemType.name}`,
      schema: {
        title: `PaginatedResponseOf${itemType.name}`,
        allOf: [
          { $ref: getSchemaPath(PaginatedResponseDto) },
          {
            properties: {
              items: {
                type: 'array',
                items: { $ref: getSchemaPath(itemType) },
              },
            },
          },
        ],
      },
    })
  )
}

/**
 * Decorator for create endpoint responses
 */
export function ApiCreateResponse(itemType: Type<any>, description?: string) {
  return SmartResponse({
    success: itemType,
    successStatus: HttpStatus.CREATED,
    successDescription: description ?? `${itemType.name} created successfully`,
    includeCommonErrors: true,
  })
}

/**
 * Decorator for update endpoint responses
 */
export function ApiUpdateResponse(itemType: Type<any>, description?: string) {
  return SmartResponse({
    success: itemType,
    successStatus: HttpStatus.OK,
    successDescription: description ?? `${itemType.name} updated successfully`,
    includeCommonErrors: true,
  })
}

/**
 * Decorator for single resource get responses
 */
export function ApiGetResponse(itemType: Type<any>, description?: string) {
  return SmartResponse({
    success: itemType,
    successStatus: HttpStatus.OK,
    successDescription: description ?? `${itemType.name} retrieved successfully`,
    includeCommonErrors: true,
  })
}

/**
 * Decorator for delete endpoint responses
 */
export function ApiDeleteResponse(description?: string) {
  return SmartResponse({
    successStatus: HttpStatus.OK,
    successDescription: description ?? 'Resource deleted successfully',
    includeCommonErrors: true,
    errors: [
      {
        status: HttpStatus.NOT_FOUND,
        description: 'Resource not found',
        schema: {
          type: 'object',
          properties: {
            statusCode: { type: 'number', example: 404 },
            message: { type: 'string', example: 'Resource not found' },
            error: { type: 'string', example: 'Not Found' },
          },
        },
      },
    ],
  })
}

/**
 * Decorator for array responses (like enums or entity arrays)
 */
export function ApiArrayResponse(itemType: 'string' | 'number' | Type<any>, description?: string) {
  const itemSchema = typeof itemType === 'string'
    ? { type: itemType }
    : { $ref: `#/components/schemas/${itemType.name}` }

  return ApiResponse({
    status: HttpStatus.OK,
    description: description ?? 'Array retrieved successfully',
    schema: {
      type: 'array',
      items: itemSchema,
    },
  })
}

/**
 * Decorator for entity array responses  
 */
export function ApiEntityArrayResponse(itemType: Type<any>, description?: string) {
  return SmartResponse({
    success: itemType,
    successDescription: description ?? `Array of ${itemType.name} retrieved successfully`,
    includeCommonErrors: true,
    isArray: true,
  })
}

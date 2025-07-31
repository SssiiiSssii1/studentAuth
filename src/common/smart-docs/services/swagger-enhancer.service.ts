import { Injectable, Logger } from '@nestjs/common'
import { OpenAPIObject, SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface'
import { SchemaRegistryService } from './schema-registry.service'
import { CircularReferenceResolverService } from './circular-reference-resolver.service'

@Injectable()
export class SwaggerEnhancerService {
  private readonly logger = new Logger(SwaggerEnhancerService.name)

  constructor(
    private readonly schemaRegistry: SchemaRegistryService,
    private readonly circularReferenceResolver: CircularReferenceResolverService
  ) { }

  /**
   * Enhance the complete OpenAPI document for better frontend code generation
   */
  enhanceOpenAPIDocument(document: OpenAPIObject): OpenAPIObject {
    this.logger.log('Starting OpenAPI document enhancement for kubb/frontend compatibility')

    let enhancedDocument = { ...document }

    // Step 1: Enhance error response schemas
    enhancedDocument.components = this.enhanceComponents(enhancedDocument.components || {})

    // Step 2: Resolve circular references
    if (enhancedDocument.components?.schemas) {
      const schemas = enhancedDocument.components.schemas as Record<string, any>
      enhancedDocument.components.schemas = this.circularReferenceResolver.resolveCircularReferences(schemas)
    }

    // Step 3: Transform schemas based on registry settings
    if (enhancedDocument.components?.schemas) {
      const schemas = enhancedDocument.components.schemas as Record<string, any>
      enhancedDocument.components.schemas = this.transformRegisteredSchemas(schemas)
    }

    // Step 4: Add global error responses to paths
    enhancedDocument.paths = this.enhancePathResponses(enhancedDocument.paths || {})

    // Step 5: Add kubb-specific extensions
    enhancedDocument = this.addKubbExtensions(enhancedDocument)

    this.logger.log('OpenAPI document enhancement completed successfully')
    return enhancedDocument
  }

  private enhanceComponents(components: any): any {
    const enhancedComponents = { ...components }

    // Ensure schemas object exists
    if (!enhancedComponents.schemas) {
      enhancedComponents.schemas = {}
    }

    // Add standard error response schemas if they don't exist
    const standardErrorSchemas = {
      StandardErrorResponse: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 400 },
          message: {
            oneOf: [
              { type: 'string' },
              { type: 'array', items: { type: 'string' } }
            ],
            example: 'Error message'
          },
          error: { type: 'string', example: 'Bad Request' }
        },
        required: ['statusCode', 'message', 'error']
      },
      ValidationErrorResponse: {
        allOf: [
          { $ref: '#/components/schemas/StandardErrorResponse' },
          {
            type: 'object',
            properties: {
              errors: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string', example: 'email' },
                    message: { type: 'string', example: 'Email must be valid' }
                  },
                  required: ['field', 'message']
                }
              }
            }
          }
        ]
      },
      UnauthorizedErrorResponse: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 401 },
          message: { type: 'string', example: 'Unauthorized' },
          error: { type: 'string', example: 'Unauthorized' }
        },
        required: ['statusCode', 'message', 'error']
      },
      ForbiddenErrorResponse: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 403 },
          message: { type: 'string', example: 'Forbidden resource' },
          error: { type: 'string', example: 'Forbidden' }
        },
        required: ['statusCode', 'message', 'error']
      },
      NotFoundErrorResponse: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 404 },
          message: { type: 'string', example: 'Resource not found' },
          error: { type: 'string', example: 'Not Found' }
        },
        required: ['statusCode', 'message', 'error']
      },
      ConflictErrorResponse: {
        type: 'object',
        properties: {
          statusCode: { type: 'number', example: 409 },
          message: { type: 'string', example: 'Resource already exists' },
          error: { type: 'string', example: 'Conflict' }
        },
        required: ['statusCode', 'message', 'error']
      }
    }

    // Add schemas that don't already exist
    Object.entries(standardErrorSchemas).forEach(([schemaName, schema]) => {
      if (!enhancedComponents.schemas[schemaName]) {
        enhancedComponents.schemas[schemaName] = schema
      }
    })

    return enhancedComponents
  }

  private transformRegisteredSchemas(schemas: Record<string, SchemaObject>): Record<string, SchemaObject> {
    const transformedSchemas = { ...schemas }

    // Apply transformations from schema registry
    Object.keys(transformedSchemas).forEach(schemaName => {
      const transformedSchema = this.schemaRegistry.transformSchema(schemaName, transformedSchemas[schemaName])
      transformedSchemas[schemaName] = transformedSchema
    })

    return transformedSchemas
  }

  private enhancePathResponses(paths: any): any {
    const enhancedPaths = { ...paths }

    Object.keys(enhancedPaths).forEach(pathKey => {
      const pathItem = enhancedPaths[pathKey]

      // For each HTTP method in this path
      const methods = ['get', 'post', 'put', 'patch', 'delete']
      methods.forEach((method: string) => {
        if (pathItem[method]) {
          pathItem[method] = this.enhanceOperationResponses(pathItem[method])
        }
      })
    })

    return enhancedPaths
  }

  private enhanceOperationResponses(operation: any): any {
    const enhancedOperation = { ...operation }

    if (!enhancedOperation.responses) {
      enhancedOperation.responses = {}
    }

    // Add common error responses if they don't exist
    const commonErrorResponses = {
      400: {
        description: 'Bad Request - Validation failed',
        content: {
          'application/json': {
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
                      field: { type: 'string', example: 'email' },
                      message: { type: 'string', example: 'Email must be valid' }
                    }
                  },
                  example: [
                    { field: 'email', message: 'Email must be valid' },
                    { field: 'password', message: 'Password must be at least 8 characters' }
                  ]
                }
              }
            }
          }
        }
      },
      401: {
        description: 'Unauthorized - Authentication required',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                statusCode: { type: 'number', example: 401 },
                message: { type: 'string', example: 'Unauthorized' },
                error: { type: 'string', example: 'Unauthorized' }
              }
            }
          }
        }
      },
      403: {
        description: 'Forbidden - Insufficient permissions',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                statusCode: { type: 'number', example: 403 },
                message: { type: 'string', example: 'Forbidden resource' },
                error: { type: 'string', example: 'Forbidden' }
              }
            }
          }
        }
      },
      404: {
        description: 'Not Found - Resource not found',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                statusCode: { type: 'number', example: 404 },
                message: { type: 'string', example: 'Resource not found' },
                error: { type: 'string', example: 'Not Found' }
              }
            }
          }
        }
      },
      409: {
        description: 'Conflict - Resource already exists',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                statusCode: { type: 'number', example: 409 },
                message: { type: 'string', example: 'Resource already exists' },
                error: { type: 'string', example: 'Conflict' }
              }
            }
          }
        }
      },
      500: {
        description: 'Internal Server Error',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                statusCode: { type: 'number', example: 500 },
                message: { type: 'string', example: 'Internal server error' },
                error: { type: 'string', example: 'Internal Server Error' }
              }
            }
          }
        }
      }
    }

    // Only add responses that make sense for the operation
    const isReadOperation = operation.summary?.toLowerCase().includes('get') ||
      operation.description?.toLowerCase().includes('retrieve')
    const isWriteOperation = ['post', 'put', 'patch', 'delete'].some(method =>
      operation.operationId?.toLowerCase().includes(method)
    )

    // Add 400 for all operations (validation can fail on any request)
    if (!enhancedOperation.responses['400']) {
      enhancedOperation.responses['400'] = commonErrorResponses[400]
    }

    // Add 401/403 for operations that likely require authentication
    if (operation.security || operation.tags?.includes('Admin') || operation.tags?.includes('auth')) {
      if (!enhancedOperation.responses['401']) {
        enhancedOperation.responses['401'] = commonErrorResponses[401]
      }
      if (!enhancedOperation.responses['403']) {
        enhancedOperation.responses['403'] = commonErrorResponses[403]
      }
    }

    // Add 404 for operations that fetch specific resources
    if (isReadOperation && (operation.parameters?.some((p: any) => p.name === 'id') || operation.operationId?.includes('ById'))) {
      if (!enhancedOperation.responses['404']) {
        enhancedOperation.responses['404'] = commonErrorResponses[404]
      }
    }

    // Add 409 for create operations
    if (isWriteOperation && operation.operationId?.toLowerCase().includes('create')) {
      if (!enhancedOperation.responses['409']) {
        enhancedOperation.responses['409'] = commonErrorResponses[409]
      }
    }

    // Always add 500 as a fallback
    if (!enhancedOperation.responses['500']) {
      enhancedOperation.responses['500'] = commonErrorResponses[500]
    }

    return enhancedOperation
  }

  private addKubbExtensions(document: OpenAPIObject): OpenAPIObject {
    const enhancedDocument = { ...document } as any

    // Add kubb-specific extensions to the root of the document
    enhancedDocument['x-kubb-optimized'] = true
    enhancedDocument['x-circular-references-resolved'] = true
    enhancedDocument['x-smart-docs-version'] = '1.0.0'

    // Add generation timestamp
    enhancedDocument['x-generated-at'] = new Date().toISOString()

    // Add info about transformations applied
    const transformationInfo = {
      circularReferencesResolved: true,
      errorResponsesEnhanced: true,
      schemaTransformationsApplied: this.schemaRegistry.getRegisteredSchemas().size > 0,
      frontendOptimized: true
    }

    enhancedDocument['x-transformations'] = transformationInfo

    return enhancedDocument as OpenAPIObject
  }
}
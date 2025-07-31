import { Type } from '@nestjs/common'

export interface CircularReferenceConfig {
  // Entity classes that should be flattened when circular
  flattenEntities?: Type<any>[]

  // Properties to exclude when flattening
  excludeProperties?: string[]

  // Properties to include as simple references (id only)
  simpleReferenceProperties?: string[]

  // Max depth for nested relationships
  maxDepth?: number

  // Transform entity relationships for frontend
  transformRelations?: boolean
}

export interface SchemaTransformOptions {
  // Handle circular references
  circularReference?: CircularReferenceConfig

  // Transform entity relationships for frontend
  transformRelations?: boolean

  // Include only specific properties
  includeProperties?: string[]

  // Exclude specific properties
  excludeProperties?: string[]

  // Custom schema transformations
  customTransforms?: Record<string, (schema: any) => any>
}

export interface SchemaRegistryOptions {
  // Auto-register all DTOs and entities
  autoRegister?: boolean

  // Specific classes to register
  registerClasses?: Type<any>[]

  // Classes to exclude from registration
  excludeClasses?: Type<any>[]

  // Custom schema naming strategy
  namingStrategy?: (cls: Type<any>) => string
}
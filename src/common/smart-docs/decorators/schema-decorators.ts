import { SetMetadata } from '@nestjs/common'
import { SchemaTransformOptions } from '../interfaces'

// Metadata keys for schema transformation
export const SMART_SCHEMA_TRANSFORM_KEY = 'smart-docs:schema-transform'
export const SMART_SCHEMA_CIRCULAR_SAFE_KEY = 'smart-docs:circular-safe'
export const SMART_SCHEMA_FLATTEN_RELATIONS_KEY = 'smart-docs:flatten-relations'

/**
 * Decorator to mark a class as needing schema transformation
 */
export function SmartSchema(options: SchemaTransformOptions = {}) {
  return SetMetadata(SMART_SCHEMA_TRANSFORM_KEY, options)
}

/**
 * Decorator to mark a class as circular reference safe
 * This will flatten the schema to prevent kubb/zod circular reference issues
 */
export function CircularSafe(options: {
  maxDepth?: number
  excludeRelations?: string[]
  keepOnlyIds?: string[]
} = {}) {
  return SetMetadata(SMART_SCHEMA_CIRCULAR_SAFE_KEY, options)
}

/**
 * Decorator to automatically flatten relationship properties for frontend consumption
 * Instead of full nested objects, only keeps essential fields like id, name, title
 */
export function FlattenRelations(relations: string[] | { [relationName: string]: string[] }) {
  return SetMetadata(SMART_SCHEMA_FLATTEN_RELATIONS_KEY, relations)
}

/**
 * Helper decorator to mark entities that commonly cause circular references
 * Pre-configured for common patterns in the codebase
 */
export function KubbSafe() {
  return SmartSchema({
    circularReference: {
      maxDepth: 2,
      transformRelations: true,
      simpleReferenceProperties: ['id', 'name', 'title', 'email']
    }
  })
}

/**
 * Decorator for response DTOs that need to be optimized for frontend code generation
 */
export function FrontendOptimized(options: {
  flattenNestedObjects?: boolean
  maxNestingDepth?: number
  excludeHeavyRelations?: string[]
} = {}) {
  return SmartSchema({
    circularReference: {
      maxDepth: options.maxNestingDepth ?? 2,
      excludeProperties: options.excludeHeavyRelations,
      transformRelations: true
    },
    transformRelations: options.flattenNestedObjects ?? true
  })
}
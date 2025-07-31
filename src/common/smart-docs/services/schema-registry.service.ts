import { Injectable, Type } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface'
import {
  SMART_SCHEMA_TRANSFORM_KEY,
  SMART_SCHEMA_CIRCULAR_SAFE_KEY,
  SMART_SCHEMA_FLATTEN_RELATIONS_KEY
} from '../decorators/schema-decorators'
import { SchemaTransformOptions, SchemaRegistryOptions } from '../interfaces'

@Injectable()
export class SchemaRegistryService {
  private readonly registeredSchemas = new Map<string, Type<any>>()
  private readonly schemaTransforms = new Map<string, SchemaTransformOptions>()
  private readonly circularSafeSchemas = new Set<string>()

  constructor(private readonly reflector: Reflector) { }

  /**
   * Register a schema class with optional transform options
   */
  registerSchema(schemaClass: Type<any>, options?: SchemaTransformOptions) {
    const schemaName = schemaClass.name
    this.registeredSchemas.set(schemaName, schemaClass)

    // Check for metadata-based transform options
    const metadataOptions = this.reflector.get(SMART_SCHEMA_TRANSFORM_KEY, schemaClass)
    const circularSafeOptions = this.reflector.get(SMART_SCHEMA_CIRCULAR_SAFE_KEY, schemaClass)
    const flattenRelationsOptions = this.reflector.get(SMART_SCHEMA_FLATTEN_RELATIONS_KEY, schemaClass)

    if (metadataOptions || options) {
      this.schemaTransforms.set(schemaName, {
        ...metadataOptions,
        ...options
      })
    }

    if (circularSafeOptions) {
      this.circularSafeSchemas.add(schemaName)
    }

    if (flattenRelationsOptions) {
      const existingTransform = this.schemaTransforms.get(schemaName) || {}
      this.schemaTransforms.set(schemaName, {
        ...existingTransform,
        transformRelations: true,
        circularReference: {
          ...existingTransform.circularReference,
          excludeProperties: Array.isArray(flattenRelationsOptions)
            ? flattenRelationsOptions
            : Object.keys(flattenRelationsOptions)
        }
      })
    }
  }

  /**
   * Auto-register schemas from multiple classes
   */
  autoRegisterSchemas(classes: Type<any>[], options?: SchemaRegistryOptions) {
    const excludeClasses = new Set(options?.excludeClasses?.map(cls => cls.name) || [])
    const namingStrategy = options?.namingStrategy || ((cls: Type<any>) => cls.name)

    classes.forEach(cls => {
      const schemaName = namingStrategy(cls)
      if (!excludeClasses.has(cls.name)) {
        this.registerSchema(cls)
      }
    })
  }

  /**
   * Get all registered schema classes
   */
  getRegisteredSchemas(): Map<string, Type<any>> {
    return new Map(this.registeredSchemas)
  }

  /**
   * Get transform options for a specific schema
   */
  getSchemaTransformOptions(schemaName: string): SchemaTransformOptions | undefined {
    return this.schemaTransforms.get(schemaName)
  }

  /**
   * Check if a schema is marked as circular safe
   */
  isCircularSafe(schemaName: string): boolean {
    return this.circularSafeSchemas.has(schemaName)
  }

  /**
   * Transform a schema object based on registered transform options
   */
  transformSchema(schemaName: string, originalSchema: SchemaObject): SchemaObject {
    const transformOptions = this.getSchemaTransformOptions(schemaName)
    if (!transformOptions) {
      return originalSchema
    }

    let transformedSchema = { ...originalSchema }

    // Apply circular reference handling
    if (transformOptions.circularReference) {
      transformedSchema = this.handleCircularReferences(transformedSchema, transformOptions.circularReference)
    }

    // Apply relation transformations
    if (transformOptions.transformRelations) {
      transformedSchema = this.transformRelations(transformedSchema)
    }

    // Apply property filtering
    if (transformOptions.includeProperties) {
      transformedSchema = this.filterIncludeProperties(transformedSchema, transformOptions.includeProperties)
    }
    if (transformOptions.excludeProperties) {
      transformedSchema = this.filterExcludeProperties(transformedSchema, transformOptions.excludeProperties)
    }

    // Apply custom transforms
    if (transformOptions.customTransforms && transformOptions.customTransforms[schemaName]) {
      transformedSchema = transformOptions.customTransforms[schemaName](transformedSchema)
    }

    return transformedSchema
  }

  private handleCircularReferences(schema: SchemaObject, config: any): SchemaObject {
    const { maxDepth = 2, excludeProperties = [], simpleReferenceProperties = ['id'] } = config

    if (!schema.properties) return schema

    const transformedSchema = { ...schema, properties: { ...schema.properties } }

    // Transform nested object references to simple references
    Object.keys(transformedSchema.properties).forEach(propertyName => {
      const property = transformedSchema.properties![propertyName]

      if (excludeProperties.includes(propertyName)) {
        delete transformedSchema.properties![propertyName]
        return
      }

      // Handle object references (like relationships)
      if (property && typeof property === 'object' && '$ref' in property) {
        // Convert complex reference to simple reference with only essential fields
        transformedSchema.properties![propertyName] = {
          type: 'object',
          properties: simpleReferenceProperties.reduce((acc: any, prop: string) => {
            acc[prop] = prop === 'id'
              ? { type: 'string', format: 'uuid' }
              : { type: 'string' }
            return acc
          }, {} as any),
          description: `Simplified reference to ${propertyName}`
        }
      }

      // Handle array of references
      if (property && typeof property === 'object' && 'type' in property && property.type === 'array') {
        const items = (property as any).items
        if (items && '$ref' in items) {
          transformedSchema.properties![propertyName] = {
            type: 'array',
            items: {
              type: 'object',
              properties: simpleReferenceProperties.reduce((acc: any, prop: string) => {
                acc[prop] = prop === 'id'
                  ? { type: 'string', format: 'uuid' }
                  : { type: 'string' }
                return acc
              }, {} as any)
            },
            description: `Array of simplified ${propertyName} references`
          }
        }
      }
    })

    return transformedSchema
  }

  private transformRelations(schema: SchemaObject): SchemaObject {
    // Transform relationship properties to be frontend-friendly
    if (!schema.properties) return schema

    const transformedSchema = { ...schema, properties: { ...schema.properties } }

    // Common relationship property patterns to transform
    const relationshipPatterns = ['_id', 'Entity', 'entities']

    Object.keys(transformedSchema.properties).forEach(propertyName => {
      const isRelationship = relationshipPatterns.some(pattern =>
        propertyName.includes(pattern) || propertyName.endsWith('s')
      )

      if (isRelationship) {
        // Keep the property but add additional metadata for frontend usage
        const property = transformedSchema.properties![propertyName]
        if (property && typeof property === 'object') {
          (property as any)['x-frontend-optimized'] = true
        }
      }
    })

    return transformedSchema
  }

  private filterIncludeProperties(schema: SchemaObject, includeProperties: string[]): SchemaObject {
    if (!schema.properties) return schema

    const filteredProperties: any = {}
    includeProperties.forEach(prop => {
      if (schema.properties![prop]) {
        filteredProperties[prop] = schema.properties![prop]
      }
    })

    return { ...schema, properties: filteredProperties }
  }

  private filterExcludeProperties(schema: SchemaObject, excludeProperties: string[]): SchemaObject {
    if (!schema.properties) return schema

    const filteredProperties = { ...schema.properties }
    excludeProperties.forEach(prop => {
      delete filteredProperties[prop]
    })

    return { ...schema, properties: filteredProperties }
  }
}
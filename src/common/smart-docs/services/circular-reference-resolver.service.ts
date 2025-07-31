import { Injectable, Logger } from '@nestjs/common'
import { SchemaObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface'

export interface CircularReferenceMap {
  [schemaName: string]: {
    referencedBy: string[]
    references: string[]
    depth: number
    isCircular: boolean
  }
}

@Injectable()
export class CircularReferenceResolverService {
  private readonly logger = new Logger(CircularReferenceResolverService.name)
  private circularityMap: CircularReferenceMap = {}

  /**
   * Analyze the schema document for circular references
   */
  analyzeCircularReferences(schemas: Record<string, SchemaObject>): CircularReferenceMap {
    this.circularityMap = {}

    // First pass: build reference map
    Object.keys(schemas).forEach(schemaName => {
      this.circularityMap[schemaName] = {
        referencedBy: [],
        references: [],
        depth: 0,
        isCircular: false
      }
    })

    // Second pass: populate references
    Object.entries(schemas).forEach(([schemaName, schema]) => {
      const references = this.extractReferences(schema)
      this.circularityMap[schemaName].references = references

      references.forEach(ref => {
        if (this.circularityMap[ref]) {
          this.circularityMap[ref].referencedBy.push(schemaName)
        }
      })
    })

    // Third pass: detect circular dependencies
    Object.keys(this.circularityMap).forEach(schemaName => {
      this.circularityMap[schemaName].isCircular = this.hasCircularDependency(schemaName, new Set())
    })

    // Log circular references found
    const circularSchemas = Object.entries(this.circularityMap)
      .filter(([_, info]) => info.isCircular)
      .map(([name]) => name)

    if (circularSchemas.length > 0) {
      this.logger.warn(`Circular references detected in schemas: ${circularSchemas.join(', ')}`)
    }

    return this.circularityMap
  }

  /**
   * Resolve circular references in schemas to make them kubb/zod-safe
   */
  resolveCircularReferences(schemas: Record<string, SchemaObject>): Record<string, SchemaObject> {
    const circularityMap = this.analyzeCircularReferences(schemas)
    const resolvedSchemas = { ...schemas }

    // Create flattened versions of circular schemas
    Object.entries(circularityMap).forEach(([schemaName, info]) => {
      if (info.isCircular) {
        resolvedSchemas[schemaName] = this.createKubbSafeSchema(schemas[schemaName], schemaName)

        // Also create a "Reference" version for use in relationships
        const referenceSchemaName = `${schemaName}Reference`
        resolvedSchemas[referenceSchemaName] = this.createReferenceSchema(schemas[schemaName], schemaName)
      }
    })

    // Update all schemas to use reference versions where appropriate
    Object.keys(resolvedSchemas).forEach(schemaName => {
      resolvedSchemas[schemaName] = this.updateSchemaReferences(
        resolvedSchemas[schemaName],
        circularityMap
      )
    })

    return resolvedSchemas
  }

  private extractReferences(schema: SchemaObject, visited = new Set<string>()): string[] {
    if (!schema || typeof schema !== 'object') return []

    const references: string[] = []

    // Handle direct $ref
    if ('$ref' in schema && typeof schema.$ref === 'string') {
      const refName = this.extractSchemaNameFromRef(schema.$ref)
      if (refName && !visited.has(refName)) {
        references.push(refName)
      }
    }

    // Handle properties
    if (schema.properties) {
      Object.values(schema.properties).forEach(property => {
        if (property && typeof property === 'object') {
          const nestedRefs = this.extractReferences(property as SchemaObject, visited)
          references.push(...nestedRefs)
        }
      })
    }

    // Handle array items
    if (schema.items && typeof schema.items === 'object') {
      const itemRefs = this.extractReferences(schema.items as SchemaObject, visited)
      references.push(...itemRefs)
    }

    // Handle allOf, oneOf, anyOf
    ;['allOf', 'oneOf', 'anyOf'].forEach(key => {
      if ((schema as any)[key] && Array.isArray((schema as any)[key])) {
        (schema as any)[key].forEach((subSchema: any) => {
          const subRefs = this.extractReferences(subSchema, visited)
          references.push(...subRefs)
        })
      }
    })

    return [...new Set(references)] // Remove duplicates
  }

  private extractSchemaNameFromRef(ref: string): string | null {
    const match = ref.match(/#\/components\/schemas\/(.+)$/)
    return match ? match[1] : null
  }

  private hasCircularDependency(schemaName: string, visited: Set<string>): boolean {
    if (visited.has(schemaName)) {
      return true // Circular dependency found
    }

    visited.add(schemaName)

    const info = this.circularityMap[schemaName]
    if (!info) return false

    // Check if any of our references eventually lead back to us
    for (const reference of info.references) {
      if (this.hasCircularDependency(reference, new Set(visited))) {
        return true
      }
    }

    return false
  }

  /**
   * Handle specific known circular references aggressively
   */
  private handleKnownCircularReferences(schema: SchemaObject, schemaName: string): void {
    if (!schema.properties) return

    // SessionEntity: Remove full program relation, keep only program_id
    if (schemaName === 'SessionEntity' && schema.properties['program']) {
      delete schema.properties['program']
      this.logger.log('Removed circular program property from SessionEntity')
    }

    // ProgramEntity: Remove full sessions array, keep only essential data
    if (schemaName === 'ProgramEntity' && schema.properties['sessions']) {
      delete schema.properties['sessions']
      this.logger.log('Removed circular sessions array from ProgramEntity')
    }

    // Remove other known problematic relations
    const problematicRelations = ['session_material', 'scheduled_sessions', 'instructors']
    problematicRelations.forEach(relation => {
      if (schema.properties![relation]) {
        delete schema.properties![relation]
        this.logger.log(`Removed potentially circular ${relation} from ${schemaName}`)
      }
    })
  }

  private createKubbSafeSchema(originalSchema: SchemaObject, schemaName: string): SchemaObject {
    if (!originalSchema.properties) return originalSchema

    const kubbSafeSchema: SchemaObject = {
      ...originalSchema,
      properties: { ...originalSchema.properties }
    }

    // Handle specific known circular references more aggressively
    this.handleKnownCircularReferences(kubbSafeSchema, schemaName)

    // Identify properties that are likely to cause circular references
    const circularProneProperties = this.identifyCircularProneProperties(originalSchema)

    circularProneProperties.forEach(propertyName => {
      const property = kubbSafeSchema.properties![propertyName]
      if (!property) return

      // Replace with reference schema or simple representation
      kubbSafeSchema.properties![propertyName] = this.simplifyPropertyForKubb(property, propertyName)
    })

      // Add metadata to indicate this is a kubb-optimized schema
      ; (kubbSafeSchema as any)['x-kubb-safe'] = true
      ; (kubbSafeSchema as any)['x-original-schema'] = schemaName

    return kubbSafeSchema
  }

  private createReferenceSchema(originalSchema: SchemaObject, schemaName: string): SchemaObject {
    // Create a minimal reference schema with only essential fields
    const essentialFields = ['id', 'name', 'title', 'email', 'status']
    const referenceProperties: Record<string, any> = {}

    if (originalSchema.properties) {
      essentialFields.forEach(field => {
        if (originalSchema.properties![field]) {
          referenceProperties[field] = originalSchema.properties![field]
        }
      })
    }

    const referenceSchema: any = {
      type: 'object',
      properties: referenceProperties,
      description: `Reference version of ${schemaName} for circular reference resolution`,
    }

    referenceSchema['x-reference-schema'] = true
    referenceSchema['x-original-schema'] = schemaName

    return referenceSchema as SchemaObject
  }

  private identifyCircularProneProperties(schema: SchemaObject): string[] {
    if (!schema.properties) return []

    const circularProneProperties: string[] = []

    Object.entries(schema.properties).forEach(([propertyName, property]) => {
      if (!property || typeof property !== 'object') return

      // Check for relationship patterns
      const isRelationship = (
        propertyName.endsWith('s') || // plural (sessions, programs)
        propertyName.includes('_id') || // foreign key
        propertyName.toLowerCase().includes('entity') || // entity reference
        '$ref' in property || // direct reference
        (property.type === 'array' && (property as any).items && '$ref' in (property as any).items) // array of references
      )

      if (isRelationship) {
        circularProneProperties.push(propertyName)
      }
    })

    return circularProneProperties
  }

  private simplifyPropertyForKubb(property: any, propertyName: string): any {
    // Handle direct $ref
    if ('$ref' in property) {
      const refName = this.extractSchemaNameFromRef(property.$ref)
      if (refName && this.circularityMap[refName]?.isCircular) {
        return {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            title: { type: 'string' }
          },
          description: `Simplified ${propertyName} to prevent circular reference`,
          'x-simplified-reference': refName
        }
      }
    }

    // Handle array of $ref
    if (property.type === 'array' && property.items && '$ref' in property.items) {
      const refName = this.extractSchemaNameFromRef(property.items.$ref)
      if (refName && this.circularityMap[refName]?.isCircular) {
        return {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              name: { type: 'string' },
              title: { type: 'string' }
            },
            'x-simplified-reference': refName
          },
          description: `Array of simplified ${propertyName} to prevent circular reference`
        }
      }
    }

    return property
  }

  private updateSchemaReferences(schema: SchemaObject, circularityMap: CircularReferenceMap): SchemaObject {
    if (!schema.properties) return schema

    const updatedSchema = { ...schema, properties: { ...schema.properties } }

    Object.entries(updatedSchema.properties).forEach(([propertyName, property]) => {
      if (property && typeof property === 'object') {
        updatedSchema.properties![propertyName] = this.updatePropertyReferences(property, circularityMap)
      }
    })

    return updatedSchema
  }

  private updatePropertyReferences(property: any, circularityMap: CircularReferenceMap): any {
    if ('$ref' in property) {
      const refName = this.extractSchemaNameFromRef(property.$ref)
      if (refName && circularityMap[refName]?.isCircular) {
        // Replace with reference to the simplified version
        return {
          $ref: `#/components/schemas/${refName}Reference`
        }
      }
    }

    if (property.type === 'array' && property.items && '$ref' in property.items) {
      const refName = this.extractSchemaNameFromRef(property.items.$ref)
      if (refName && circularityMap[refName]?.isCircular) {
        return {
          ...property,
          items: {
            $ref: `#/components/schemas/${refName}Reference`
          }
        }
      }
    }

    return property
  }
}
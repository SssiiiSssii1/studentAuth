import * as fs from 'fs'
import * as https from 'https'
import * as http from 'http'

interface ValidateOptions {
  url?: string
  file?: string
  kubb: boolean
  zod: boolean
}

interface ValidationResult {
  isValid: boolean
  issues: ValidationIssue[]
  score: number
  summary: ValidationSummary
}

interface ValidationIssue {
  type: 'circular-reference' | 'missing-error-response' | 'incomplete-schema' | 'kubb-incompatible'
  severity: 'error' | 'warning' | 'info'
  message: string
  path?: string
  suggestion: string
}

interface ValidationSummary {
  totalSchemas: number
  circularReferences: number
  missingErrorResponses: number
  kubbCompatibilityScore: number
  zodCompatibilityScore: number
}

export class ValidateCommand {
  static async execute(options: ValidateOptions) {
    console.log('🔍 Validating OpenAPI specification for frontend compatibility...\n')

    try {
      const spec = await this.loadOpenAPISpec(options)
      const result = await this.validateSpec(spec, options)

      this.displayResults(result)

      if (result.isValid) {
        console.log('✅ Your OpenAPI spec is ready for frontend code generation!')
      } else {
        console.log('❌ Issues found that may affect frontend code generation.')
        process.exit(1)
      }
    } catch (error) {
      console.error('❌ Failed to validate OpenAPI spec:', error instanceof Error ? error.message : String(error))
      process.exit(1)
    }
  }

  private static async loadOpenAPISpec(options: ValidateOptions): Promise<any> {
    if (options.file) {
      if (!fs.existsSync(options.file)) {
        throw new Error(`File not found: ${options.file}`)
      }
      const content = fs.readFileSync(options.file, 'utf-8')
      return JSON.parse(content)
    }

    if (options.url) {
      return new Promise((resolve, reject) => {
        const client = options.url!.startsWith('https') ? https : http

        client.get(options.url!, (res) => {
          let data = ''

          res.on('data', (chunk) => {
            data += chunk
          })

          res.on('end', () => {
            try {
              resolve(JSON.parse(data))
            } catch (error) {
              reject(new Error('Invalid JSON response'))
            }
          })
        }).on('error', reject)
      })
    }

    throw new Error('Either --url or --file must be specified')
  }

  private static async validateSpec(spec: any, options: ValidateOptions): Promise<ValidationResult> {
    const issues: ValidationIssue[] = []

    // Basic OpenAPI validation
    if (!spec.openapi && !spec.swagger) {
      issues.push({
        type: 'incomplete-schema',
        severity: 'error',
        message: 'Invalid OpenAPI specification - missing version field',
        suggestion: 'Ensure your OpenAPI spec includes the "openapi" field'
      })
    }

    if (!spec.components?.schemas) {
      issues.push({
        type: 'incomplete-schema',
        severity: 'error',
        message: 'No schemas found in OpenAPI specification',
        suggestion: 'Ensure your DTOs are properly documented with @ApiProperty decorators'
      })

      return {
        isValid: false,
        issues,
        score: 0,
        summary: {
          totalSchemas: 0,
          circularReferences: 0,
          missingErrorResponses: 0,
          kubbCompatibilityScore: 0,
          zodCompatibilityScore: 0
        }
      }
    }

    // Analyze schemas
    const schemas = spec.components.schemas
    const schemaNames = Object.keys(schemas)

    // Check for circular references
    const circularRefs = this.detectCircularReferences(schemas)
    circularRefs.forEach(ref => {
      issues.push({
        type: 'circular-reference',
        severity: options.kubb ? 'error' : 'warning',
        message: `Circular reference detected in schema: ${ref}`,
        path: ref,
        suggestion: 'Use @KubbSafe() decorator on entities to resolve circular references'
      })
    })

    // Check for missing error responses
    const missingErrorResponses = this.checkErrorResponses(spec.paths || {})
    missingErrorResponses.forEach(path => {
      issues.push({
        type: 'missing-error-response',
        severity: 'warning',
        message: `Missing error responses for path: ${path}`,
        path,
        suggestion: 'Use @ApiCrudResponses() or @SmartResponse() to document error responses'
      })
    })

    // Kubb-specific validation
    if (options.kubb) {
      const kubbIssues = this.validateKubbCompatibility(schemas)
      issues.push(...kubbIssues)
    }

    // Zod-specific validation
    if (options.zod) {
      const zodIssues = this.validateZodCompatibility(schemas)
      issues.push(...zodIssues)
    }

    const summary: ValidationSummary = {
      totalSchemas: schemaNames.length,
      circularReferences: circularRefs.length,
      missingErrorResponses: missingErrorResponses.length,
      kubbCompatibilityScore: this.calculateKubbScore(schemas, issues),
      zodCompatibilityScore: this.calculateZodScore(schemas, issues)
    }

    const score = this.calculateOverallScore(issues, summary)
    const isValid = issues.filter(i => i.severity === 'error').length === 0

    return {
      isValid,
      issues,
      score,
      summary
    }
  }

  private static detectCircularReferences(schemas: any): string[] {
    const circularRefs: string[] = []
    const visited = new Set<string>()
    const visiting = new Set<string>()

    const visit = (schemaName: string, path: string[] = []): boolean => {
      if (visiting.has(schemaName)) {
        circularRefs.push(path.concat(schemaName).join(' → '))
        return true
      }

      if (visited.has(schemaName)) {
        return false
      }

      visiting.add(schemaName)

      const schema = schemas[schemaName]
      if (schema?.properties) {
        Object.entries(schema.properties).forEach(([propName, prop]: [string, any]) => {
          const ref = this.extractRef(prop)
          if (ref && schemas[ref]) {
            visit(ref, path.concat(schemaName, propName))
          }
        })
      }

      visiting.delete(schemaName)
      visited.add(schemaName)
      return false
    }

    Object.keys(schemas).forEach(schemaName => {
      if (!visited.has(schemaName)) {
        visit(schemaName)
      }
    })

    return [...new Set(circularRefs)]
  }

  private static extractRef(prop: any): string | null {
    if (prop.$ref) {
      const match = prop.$ref.match(/#\/components\/schemas\/(.+)$/)
      return match ? match[1] : null
    }

    if (prop.items?.$ref) {
      const match = prop.items.$ref.match(/#\/components\/schemas\/(.+)$/)
      return match ? match[1] : null
    }

    return null
  }

  private static checkErrorResponses(paths: any): string[] {
    const missingErrorResponses: string[] = []

    Object.entries(paths).forEach(([pathName, pathItem]: [string, any]) => {
      Object.entries(pathItem).forEach(([method, operation]: [string, any]) => {
        if (['get', 'post', 'put', 'patch', 'delete'].includes(method)) {
          const responses = operation.responses || {}

          // Check for common error responses
          const expectedErrors = ['400', '401', '403', '404', '500']
          const missingErrors = expectedErrors.filter(code => !responses[code])

          if (missingErrors.length > 0) {
            missingErrorResponses.push(`${method.toUpperCase()} ${pathName} (missing: ${missingErrors.join(', ')})`)
          }
        }
      })
    })

    return missingErrorResponses
  }

  private static validateKubbCompatibility(schemas: any): ValidationIssue[] {
    const issues: ValidationIssue[] = []

    Object.entries(schemas).forEach(([schemaName, schema]: [string, any]) => {
      // Check for lazy loading indicators (potential circular refs)
      if (this.hasLazyLoading(schema)) {
        issues.push({
          type: 'kubb-incompatible',
          severity: 'error',
          message: `Schema ${schemaName} may cause kubb to generate z.lazy() which breaks type inference`,
          path: schemaName,
          suggestion: 'Apply @KubbSafe() decorator to flatten circular references'
        })
      }

      // Check for missing examples
      if (this.isMissingExamples(schema)) {
        issues.push({
          type: 'kubb-incompatible',
          severity: 'info',
          message: `Schema ${schemaName} lacks examples - kubb generates better code with examples`,
          path: schemaName,
          suggestion: 'Add examples to @ApiProperty decorators or use smart field decorators'
        })
      }
    })

    return issues
  }

  private static validateZodCompatibility(schemas: any): ValidationIssue[] {
    const issues: ValidationIssue[] = []

    Object.entries(schemas).forEach(([schemaName, schema]: [string, any]) => {
      // Check for zod-incompatible patterns
      if (this.hasZodIncompatiblePatterns(schema)) {
        issues.push({
          type: 'kubb-incompatible',
          severity: 'warning',
          message: `Schema ${schemaName} contains patterns that may not translate well to zod`,
          path: schemaName,
          suggestion: 'Consider simplifying complex schema patterns for better zod compatibility'
        })
      }
    })

    return issues
  }

  private static hasLazyLoading(schema: any): boolean {
    // Simplified check - in reality, you'd analyze the entire reference graph
    const hasCircularPattern = JSON.stringify(schema).includes('$ref')
    return hasCircularPattern && this.countRefs(schema) > 2
  }

  private static isMissingExamples(schema: any): boolean {
    if (!schema.properties) return false

    return Object.values(schema.properties).some((prop: any) => !prop.example)
  }

  private static hasZodIncompatiblePatterns(schema: any): boolean {
    // Check for patterns that don't translate well to zod
    const schemaStr = JSON.stringify(schema)
    return schemaStr.includes('anyOf') || schemaStr.includes('oneOf') || schemaStr.includes('not')
  }

  private static countRefs(schema: any, visited = new Set()): number {
    if (!schema || typeof schema !== 'object' || visited.has(schema)) return 0

    visited.add(schema)
    let count = 0

    if (schema.$ref) count++

    Object.values(schema).forEach(value => {
      if (typeof value === 'object') {
        count += this.countRefs(value, visited)
      }
    })

    return count
  }

  private static calculateKubbScore(schemas: any, issues: ValidationIssue[]): number {
    const kubbIssues = issues.filter(i => i.type === 'kubb-incompatible' || i.type === 'circular-reference')
    const totalSchemas = Object.keys(schemas).length
    const problemSchemas = kubbIssues.length

    return Math.max(0, 100 - (problemSchemas / Math.max(totalSchemas, 1)) * 100)
  }

  private static calculateZodScore(schemas: any, issues: ValidationIssue[]): number {
    const zodIssues = issues.filter(i => i.type === 'kubb-incompatible' && i.message.includes('zod'))
    const totalSchemas = Object.keys(schemas).length
    const problemSchemas = zodIssues.length

    return Math.max(0, 100 - (problemSchemas / Math.max(totalSchemas, 1)) * 100)
  }

  private static calculateOverallScore(issues: ValidationIssue[], summary: ValidationSummary): number {
    const weights = { error: 10, warning: 5, info: 1 }
    const penalty = issues.reduce((sum, issue) => sum + weights[issue.severity], 0)

    return Math.max(0, 100 - penalty)
  }

  private static displayResults(result: ValidationResult) {
    const { issues, score, summary } = result

    console.log('📊 Validation Results:\n')

    // Summary
    console.log('📈 Summary:')
    console.log(`  Overall Score: ${score}/100`)
    console.log(`  Total Schemas: ${summary.totalSchemas}`)
    console.log(`  Circular References: ${summary.circularReferences}`)
    console.log(`  Missing Error Responses: ${summary.missingErrorResponses}`)
    if (summary.kubbCompatibilityScore > 0) {
      console.log(`  Kubb Compatibility: ${summary.kubbCompatibilityScore.toFixed(1)}/100`)
    }
    if (summary.zodCompatibilityScore > 0) {
      console.log(`  Zod Compatibility: ${summary.zodCompatibilityScore.toFixed(1)}/100`)
    }
    console.log()

    // Issues
    if (issues.length > 0) {
      console.log('🚨 Issues Found:\n')

      issues.forEach((issue, index) => {
        const severityEmoji = issue.severity === 'error' ? '🔴' : issue.severity === 'warning' ? '🟡' : '🔵'

        console.log(`${index + 1}. ${severityEmoji} ${issue.message}`)
        if (issue.path) console.log(`   Path: ${issue.path}`)
        console.log(`   💡 ${issue.suggestion}`)
        console.log()
      })
    } else {
      console.log('✅ No issues found!\n')
    }

    // Recommendations
    if (issues.length > 0) {
      console.log('🔧 Recommendations:')

      if (summary.circularReferences > 0) {
        console.log('  1. Add @KubbSafe() decorators to entities with relationships')
      }

      if (summary.missingErrorResponses > 0) {
        console.log('  2. Use @ApiCrudResponses() or @SmartResponse() for complete error documentation')
      }

      const kubbIssues = issues.filter(i => i.type === 'kubb-incompatible')
      if (kubbIssues.length > 0) {
        console.log('  3. Review kubb-specific issues to ensure smooth frontend code generation')
      }

      console.log('  4. Consider using nestjs-smart-docs package for automatic fixes')
    }
  }
}
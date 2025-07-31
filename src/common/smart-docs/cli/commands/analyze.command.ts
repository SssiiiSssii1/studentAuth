import * as fs from 'fs'
import * as path from 'path'

// Simple glob implementation for file matching
const glob = {
  sync: (pattern: string, options?: { ignore?: string[] }): string[] => {
    // This is a simplified implementation
    // In a real scenario, you'd use the glob package or implement proper file matching
    const files: string[] = []

    // For now, return empty array as this is just for demonstration
    // In production, you'd implement proper glob matching or use the glob package
    return files
  }
}

interface AnalyzeOptions {
  path: string
  exclude: string
  output: 'json' | 'table'
}

interface AnalysisResult {
  file: string
  issues: AnalysisIssue[]
  score: number
}

interface AnalysisIssue {
  type: 'boilerplate' | 'missing-response' | 'circular-reference' | 'validation-error'
  severity: 'high' | 'medium' | 'low'
  message: string
  line?: number
  suggestion: string
  autoFixable: boolean
}

export class AnalyzeCommand {
  static async execute(options: AnalyzeOptions) {
    console.log('🔍 Analyzing your NestJS codebase for documentation improvements...\n')

    const files = await this.findFiles(options.path, options.exclude)
    const results: AnalysisResult[] = []

    for (const file of files) {
      const result = await this.analyzeFile(file)
      if (result.issues.length > 0) {
        results.push(result)
      }
    }

    this.displayResults(results, options.output)
    this.displaySummary(results)
  }

  private static async findFiles(searchPath: string, exclude: string): Promise<string[]> {
    const excludePatterns = exclude.split(',').map(p => p.trim())

    // Find DTO and controller files
    const patterns = [
      `${searchPath}/**/*.dto.ts`,
      `${searchPath}/**/*.controller.ts`,
      `${searchPath}/**/*.entity.ts`
    ]

    const files: string[] = []
    for (const pattern of patterns) {
      const matches = glob.sync(pattern, { ignore: excludePatterns })
      files.push(...matches)
    }

    return files
  }

  private static async analyzeFile(filePath: string): Promise<AnalysisResult> {
    const content = fs.readFileSync(filePath, 'utf-8')
    const lines = content.split('\n')
    const issues: AnalysisIssue[] = []

    // Check for boilerplate patterns
    issues.push(...this.detectBoilerplate(lines, filePath))

    // Check for missing response documentation
    issues.push(...this.detectMissingResponses(lines, filePath))

    // Check for potential circular references
    issues.push(...this.detectCircularReferences(lines, filePath))

    // Check for validation without custom messages
    issues.push(...this.detectValidationIssues(lines, filePath))

    const score = this.calculateScore(issues)

    return {
      file: filePath,
      issues,
      score
    }
  }

  private static detectBoilerplate(lines: string[], filePath: string): AnalysisIssue[] {
    const issues: AnalysisIssue[] = []
    let currentField: string | null = null
    let hasApiProperty = false
    let hasValidation = false

    lines.forEach((line, index) => {
      const trimmedLine = line.trim()

      // Detect field declarations
      if (trimmedLine.match(/^\w+:\s*\w+/)) {
        // Check if previous field had boilerplate
        if (currentField && hasApiProperty && hasValidation) {
          issues.push({
            type: 'boilerplate',
            severity: 'medium',
            message: `Field '${currentField}' uses verbose boilerplate pattern`,
            line: index,
            suggestion: `Consider using smart field decorators like @EmailField(), @NameField(), etc.`,
            autoFixable: true
          })
        }

        // Reset for new field
        currentField = trimmedLine.split(':')[0].trim()
        hasApiProperty = false
        hasValidation = false
      }

      // Check for API property decorators
      if (trimmedLine.includes('@ApiProperty') || trimmedLine.includes('@ApiPropertyOptional')) {
        hasApiProperty = true
      }

      // Check for validation decorators
      if (trimmedLine.match(/@Is\w+|@Min|@Max|@Length/)) {
        hasValidation = true
      }
    })

    return issues
  }

  private static detectMissingResponses(lines: string[], filePath: string): AnalysisIssue[] {
    const issues: AnalysisIssue[] = []

    if (!filePath.includes('.controller.ts')) return issues

    let insideMethod = false
    let methodName = ''
    let hasApiResponse = false

    lines.forEach((line, index) => {
      const trimmedLine = line.trim()

      // Detect controller methods
      if (trimmedLine.match(/@(Get|Post|Put|Patch|Delete)/)) {
        insideMethod = true
        hasApiResponse = false
      }

      if (insideMethod && trimmedLine.includes('async ')) {
        methodName = trimmedLine.split('async ')[1]?.split('(')[0] || 'unknown'

        if (!hasApiResponse) {
          issues.push({
            type: 'missing-response',
            severity: 'high',
            message: `Method '${methodName}' lacks response documentation`,
            line: index,
            suggestion: `Add @ApiCrudResponses() or @SmartResponse() to document success and error responses`,
            autoFixable: false
          })
        }

        insideMethod = false
      }

      if (trimmedLine.includes('@ApiResponse')) {
        hasApiResponse = true
      }
    })

    return issues
  }

  private static detectCircularReferences(lines: string[], filePath: string): AnalysisIssue[] {
    const issues: AnalysisIssue[] = []

    if (!filePath.includes('.entity.ts')) return issues

    const relationshipPatterns = ['@OneToMany', '@ManyToOne', '@ManyToMany', '@OneToOne']
    let hasRelationships = false
    let hasKubbSafe = false

    lines.forEach((line, index) => {
      const trimmedLine = line.trim()

      if (relationshipPatterns.some(pattern => trimmedLine.includes(pattern))) {
        hasRelationships = true
      }

      if (trimmedLine.includes('@KubbSafe') || trimmedLine.includes('@FrontendOptimized')) {
        hasKubbSafe = true
      }
    })

    if (hasRelationships && !hasKubbSafe) {
      issues.push({
        type: 'circular-reference',
        severity: 'high',
        message: 'Entity has relationships but no circular reference protection',
        suggestion: 'Add @KubbSafe() decorator to prevent circular references in frontend code generation',
        autoFixable: true
      })
    }

    return issues
  }

  private static detectValidationIssues(lines: string[], filePath: string): AnalysisIssue[] {
    const issues: AnalysisIssue[] = []

    lines.forEach((line, index) => {
      const trimmedLine = line.trim()

      // Check for validation decorators without custom messages
      const validationMatch = trimmedLine.match(/@(IsEmail|IsString|MinLength|MaxLength)\(\)/)
      if (validationMatch) {
        issues.push({
          type: 'validation-error',
          severity: 'low',
          message: `Validation decorator '${validationMatch[1]}' lacks custom error message`,
          line: index + 1,
          suggestion: 'Add custom error messages to improve user experience',
          autoFixable: true
        })
      }
    })

    return issues
  }

  private static calculateScore(issues: AnalysisIssue[]): number {
    const weights = { high: 3, medium: 2, low: 1 }
    const totalWeight = issues.reduce((sum, issue) => sum + weights[issue.severity], 0)
    return Math.max(0, 100 - totalWeight * 2) // Score out of 100
  }

  private static displayResults(results: AnalysisResult[], format: 'json' | 'table') {
    if (format === 'json') {
      console.log(JSON.stringify(results, null, 2))
      return
    }

    console.log('📊 Analysis Results:\n')

    results.forEach(result => {
      const scoreEmoji = result.score >= 80 ? '🟢' : result.score >= 60 ? '🟡' : '🔴'
      console.log(`${scoreEmoji} ${result.file} (Score: ${result.score}/100)`)

      result.issues.forEach(issue => {
        const severityEmoji = issue.severity === 'high' ? '🔴' : issue.severity === 'medium' ? '🟡' : '🟤'
        const fixEmoji = issue.autoFixable ? '🔧' : '💡'

        console.log(`  ${severityEmoji} ${fixEmoji} ${issue.message}`)
        if (issue.line) console.log(`    Line: ${issue.line}`)
        console.log(`    💡 ${issue.suggestion}`)
        console.log()
      })

      console.log()
    })
  }

  private static displaySummary(results: AnalysisResult[]) {
    const totalFiles = results.length
    const totalIssues = results.reduce((sum, r) => sum + r.issues.length, 0)
    const avgScore = results.reduce((sum, r) => sum + r.score, 0) / Math.max(totalFiles, 1)
    const autoFixableIssues = results.reduce((sum, r) => sum + r.issues.filter(i => i.autoFixable).length, 0)

    console.log('📈 Summary:')
    console.log(`  Files analyzed: ${totalFiles}`)
    console.log(`  Total issues found: ${totalIssues}`)
    console.log(`  Average score: ${avgScore.toFixed(1)}/100`)
    console.log(`  Auto-fixable issues: ${autoFixableIssues}`)
    console.log()
    console.log('💡 Next steps:')
    console.log('  1. Run `smart-docs suggest --fix` to apply automatic fixes')
    console.log('  2. Convert high-boilerplate DTOs to use smart field decorators')
    console.log('  3. Add response documentation to controllers')
    console.log('  4. Apply @KubbSafe() to entities with relationships')
  }
}
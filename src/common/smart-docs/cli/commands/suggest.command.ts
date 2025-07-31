import * as fs from 'fs'
import * as path from 'path'

interface SuggestOptions {
  file?: string
  path: string
  fix: boolean
}

interface Suggestion {
  type: 'field-decorator' | 'response-decorator' | 'entity-decorator'
  description: string
  before: string
  after: string
  confidence: number
  impact: 'high' | 'medium' | 'low'
}

export class SuggestCommand {
  static async execute(options: SuggestOptions) {
    console.log('💡 Generating improvement suggestions for your NestJS codebase...\n')

    if (options.file) {
      await this.suggestForFile(options.file, options.fix)
    } else {
      await this.suggestForPath(options.path, options.fix)
    }
  }

  private static async suggestForFile(filePath: string, autoFix: boolean) {
    if (!fs.existsSync(filePath)) {
      console.error(`❌ File not found: ${filePath}`)
      return
    }

    const content = fs.readFileSync(filePath, 'utf-8')
    const suggestions = this.generateSuggestions(content, filePath)

    if (suggestions.length === 0) {
      console.log(`✅ ${filePath} looks good! No improvements needed.`)
      return
    }

    this.displaySuggestions(filePath, suggestions)

    if (autoFix) {
      const appliedFixes = await this.applyFixes(filePath, content, suggestions)
      console.log(`🔧 Applied ${appliedFixes} automatic fixes to ${filePath}`)
    }
  }

  private static async suggestForPath(searchPath: string, autoFix: boolean) {
    // Implementation for analyzing entire path
    console.log(`Analyzing path: ${searchPath}`)
    // Similar logic to analyze command but focused on suggestions
  }

  private static generateSuggestions(content: string, filePath: string): Suggestion[] {
    const suggestions: Suggestion[] = []
    const lines = content.split('\n')

    // Detect DTO field improvement opportunities
    if (filePath.includes('.dto.ts')) {
      suggestions.push(...this.suggestFieldDecorators(lines))
    }

    // Detect controller response improvements
    if (filePath.includes('.controller.ts')) {
      suggestions.push(...this.suggestResponseDecorators(lines))
    }

    // Detect entity improvements
    if (filePath.includes('.entity.ts')) {
      suggestions.push(...this.suggestEntityDecorators(lines))
    }

    return suggestions.sort((a, b) => b.confidence - a.confidence)
  }

  private static suggestFieldDecorators(lines: string[]): Suggestion[] {
    const suggestions: Suggestion[] = []

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]?.trim() || ''

      // Email field pattern
      if (line.includes('@IsEmail()') || line.includes('email:')) {
        const apiPropertyLineIndex = this.findApiPropertyLine(lines, i)
        const fieldLine = this.findFieldDeclarationLine(lines, i)

        if (apiPropertyLineIndex !== null && fieldLine) {
          const fieldName = this.extractFieldName(fieldLine)

          suggestions.push({
            type: 'field-decorator',
            description: `Convert ${fieldName} to use @EmailField decorator`,
            before: this.extractBoilerplateCode(lines, apiPropertyLineIndex, i + 1),
            after: `@EmailField({ example: 'user@example.com' })\n${fieldLine}`,
            confidence: 0.9,
            impact: 'medium'
          })
        }
      }

      // Name field pattern
      if (line.includes('name:') && this.hasStringValidation(lines, i)) {
        const apiPropertyLineIndex = this.findApiPropertyLine(lines, i)
        const fieldLine = this.findFieldDeclarationLine(lines, i)

        if (apiPropertyLineIndex !== null && fieldLine) {
          suggestions.push({
            type: 'field-decorator',
            description: 'Convert name field to use @NameField decorator',
            before: this.extractBoilerplateCode(lines, apiPropertyLineIndex, i + 1),
            after: `@NameField({ example: 'John Smith', maxLength: 255 })\n${fieldLine}`,
            confidence: 0.85,
            impact: 'medium'
          })
        }
      }

      // UUID field pattern
      if (line.includes('@IsUUID') || (line.includes('_id:') && line.includes('string'))) {
        const apiPropertyLineIndex = this.findApiPropertyLine(lines, i)
        const fieldLine = this.findFieldDeclarationLine(lines, i)

        if (apiPropertyLineIndex !== null && fieldLine) {
          const fieldName = this.extractFieldName(fieldLine)

          suggestions.push({
            type: 'field-decorator',
            description: `Convert ${fieldName} to use @UUIDField decorator`,
            before: this.extractBoilerplateCode(lines, apiPropertyLineIndex, i + 1),
            after: `@UUIDField({ example: '123e4567-e89b-12d3-a456-426614174000' })\n${fieldLine}`,
            confidence: 0.8,
            impact: 'medium'
          })
        }
      }

      // Optional string pattern
      if (line.includes('@IsOptional') && this.hasStringValidation(lines, i + 1)) {
        const fieldLine = this.findFieldDeclarationLine(lines, i)

        if (fieldLine && fieldLine.includes('?:')) {
          const fieldName = this.extractFieldName(fieldLine)

          suggestions.push({
            type: 'field-decorator',
            description: `Convert optional ${fieldName} to use @OptionalStringField`,
            before: this.extractBoilerplateCode(lines, i - 1, i + 3),
            after: `@OptionalStringField({ description: 'Optional ${fieldName}' })\n${fieldLine}`,
            confidence: 0.75,
            impact: 'low'
          })
        }
      }
    }

    return suggestions
  }

  private static suggestResponseDecorators(lines: string[]): Suggestion[] {
    const suggestions: Suggestion[] = []

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]?.trim() || ''

      // Detect controller methods without response documentation
      if (line.match(/@(Get|Post|Put|Patch|Delete)/)) {
        const methodLine = this.findMethodDeclarationLine(lines, i)

        if (methodLine && !this.hasApiResponse(lines, i, i + 5)) {
          const httpMethod = line.match(/@(\w+)/)?.[1]
          const methodName = this.extractMethodName(methodLine)

          let suggestion = ''
          if (httpMethod === 'Get' && methodName?.includes('findAll')) {
            suggestion = '@ApiPaginatedResponse(YourDto)'
          } else if (httpMethod === 'Get') {
            suggestion = '@ApiCrudResponses(YourDto)'
          } else if (httpMethod === 'Post') {
            suggestion = '@SmartResponse({ success: YourDto, successStatus: 201 })'
          } else {
            suggestion = '@ApiCrudResponses(YourDto)'
          }

          suggestions.push({
            type: 'response-decorator',
            description: `Add response documentation to ${methodName}`,
            before: `${line}\n${methodLine}`,
            after: `${line}\n${suggestion}\n${methodLine}`,
            confidence: 0.8,
            impact: 'high'
          })
        }
      }
    }

    return suggestions
  }

  private static suggestEntityDecorators(lines: string[]): Suggestion[] {
    const suggestions: Suggestion[] = []
    let hasRelationships = false
    let hasKubbSafe = false

    // Check entire entity for patterns
    lines.forEach(line => {
      const trimmed = line.trim()
      if (trimmed.includes('@OneToMany') || trimmed.includes('@ManyToOne') ||
        trimmed.includes('@ManyToMany') || trimmed.includes('@OneToOne')) {
        hasRelationships = true
      }
      if (trimmed.includes('@KubbSafe') || trimmed.includes('@FrontendOptimized')) {
        hasKubbSafe = true
      }
    })

    if (hasRelationships && !hasKubbSafe) {
      const entityLine = lines.find(line => line.includes('export class') && line.includes('Entity'))

      if (entityLine) {
        suggestions.push({
          type: 'entity-decorator',
          description: 'Add circular reference protection for kubb compatibility',
          before: entityLine,
          after: `@KubbSafe()\n${entityLine}`,
          confidence: 0.9,
          impact: 'high'
        })
      }
    }

    return suggestions
  }

  // Helper methods
  private static findApiPropertyLine(lines: string[], startIndex: number): number | null {
    for (let i = Math.max(0, startIndex - 3); i < startIndex; i++) {
      if (lines[i]?.includes('@ApiProperty')) {
        return i
      }
    }
    return null
  }

  private static findFieldDeclarationLine(lines: string[], startIndex: number): string | null {
    for (let i = startIndex; i < Math.min(lines.length, startIndex + 3); i++) {
      if (lines[i]?.match(/^\s*\w+[?]?:\s*\w+/)) {
        return lines[i]
      }
    }
    return null
  }

  private static findMethodDeclarationLine(lines: string[], startIndex: number): string | null {
    for (let i = startIndex + 1; i < Math.min(lines.length, startIndex + 5); i++) {
      if (lines[i]?.includes('async ') || lines[i]?.match(/^\s*\w+\s*\(/)) {
        return lines[i]
      }
    }
    return null
  }

  private static hasStringValidation(lines: string[], index: number): boolean {
    return lines[index]?.includes('@IsString') ||
      lines[index + 1]?.includes('@IsString') ||
      lines[index - 1]?.includes('@IsString')
  }

  private static hasApiResponse(lines: string[], start: number, end: number): boolean {
    for (let i = start; i < Math.min(lines.length, end); i++) {
      if (lines[i]?.includes('@ApiResponse') || lines[i]?.includes('@ApiCrudResponses')) {
        return true
      }
    }
    return false
  }

  private static extractFieldName(fieldLine: string): string {
    const match = fieldLine.match(/(\w+)[?]?:/)
    return match ? match[1] : 'field'
  }

  private static extractMethodName(methodLine: string): string {
    const match = methodLine.match(/async\s+(\w+)/) || methodLine.match(/(\w+)\s*\(/)
    return match ? match[1] : 'method'
  }

  private static extractBoilerplateCode(lines: string[], start: number, end: number): string {
    return lines.slice(start, end + 1).join('\n')
  }

  private static displaySuggestions(filePath: string, suggestions: Suggestion[]) {
    console.log(`📁 ${filePath}\n`)

    suggestions.forEach((suggestion, index) => {
      const impactEmoji = suggestion.impact === 'high' ? '🔥' : suggestion.impact === 'medium' ? '⚡' : '💡'
      const confidenceBar = '█'.repeat(Math.floor(suggestion.confidence * 10))

      console.log(`${index + 1}. ${impactEmoji} ${suggestion.description}`)
      console.log(`   Confidence: ${confidenceBar} ${(suggestion.confidence * 100).toFixed(0)}%`)
      console.log(`   Impact: ${suggestion.impact}\n`)

      console.log('   Before:')
      console.log('   ' + suggestion.before.split('\n').join('\n   '))
      console.log('\n   After:')
      console.log('   ' + suggestion.after.split('\n').join('\n   '))
      console.log('\n' + '─'.repeat(60) + '\n')
    })

    console.log(`Found ${suggestions.length} improvement opportunities\n`)
  }

  private static async applyFixes(filePath: string, content: string, suggestions: Suggestion[]): Promise<number> {
    let modifiedContent = content
    let appliedCount = 0

    // Apply high-confidence suggestions
    for (const suggestion of suggestions) {
      if (suggestion.confidence >= 0.8) {
        // Simple find-replace for now
        // In a real implementation, you'd use AST transformation
        if (modifiedContent.includes(suggestion.before)) {
          modifiedContent = modifiedContent.replace(suggestion.before, suggestion.after)
          appliedCount++
        }
      }
    }

    if (appliedCount > 0) {
      // Create backup
      fs.writeFileSync(`${filePath}.backup`, content)
      // Write modified content
      fs.writeFileSync(filePath, modifiedContent)
    }

    return appliedCount
  }
}
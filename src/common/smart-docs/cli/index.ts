#!/usr/bin/env node

/**
 * CLI tool for nestjs-smart-docs
 * Helps analyze and optimize your NestJS API documentation
 */

import { Command } from 'commander'
import { AnalyzeCommand } from './commands/analyze.command'
import { SuggestCommand } from './commands/suggest.command'
import { ValidateCommand } from './commands/validate.command'

const program = new Command()

program
  .name('smart-docs')
  .description('CLI tool for nestjs-smart-docs - Analyze and optimize your NestJS API documentation')
  .version('1.0.0')

// Analyze command - scans codebase for improvement opportunities
program
  .command('analyze')
  .description('Analyze your codebase for documentation improvements')
  .option('-p, --path <path>', 'Path to analyze', './src')
  .option('--exclude <patterns>', 'Comma-separated glob patterns to exclude', 'node_modules,dist')
  .option('-o, --output <format>', 'Output format (json, table)', 'table')
  .action(AnalyzeCommand.execute)

// Suggest command - provides specific suggestions for improvements
program
  .command('suggest')
  .description('Get specific suggestions for improving your DTOs and controllers')
  .option('-f, --file <file>', 'Specific file to analyze')
  .option('-p, --path <path>', 'Path to analyze', './src')
  .option('--fix', 'Automatically apply safe fixes', false)
  .action(SuggestCommand.execute)

// Validate command - checks OpenAPI output for kubb compatibility
program
  .command('validate')
  .description('Validate generated OpenAPI spec for frontend code generator compatibility')
  .option('-u, --url <url>', 'Swagger JSON URL', 'http://localhost:3000/api-json')
  .option('-f, --file <file>', 'Path to swagger.json file')
  .option('--kubb', 'Check kubb/swagger compatibility', false)
  .option('--zod', 'Check zod schema compatibility', false)
  .action(ValidateCommand.execute)

program.parse(process.argv)

export { program }
import { Type } from '@nestjs/common'
import { HttpStatus } from '@nestjs/common'

export interface ErrorResponseConfig {
  status: HttpStatus
  description?: string
  type?: Type<any> | Function
  schema?: any
}

export interface SmartResponseOptions {
  // Success response
  success?: Type<any> | Function
  successStatus?: HttpStatus
  successDescription?: string

  // Error responses
  errors?: ErrorResponseConfig[]

  // Include common error responses automatically
  includeCommonErrors?: boolean

  // Pagination support
  isPaginated?: boolean
  paginationType?: Type<any>

  // Array support
  isArray?: boolean
}

export interface ApiSuccessOptions {
  type?: Type<any> | Function
  status?: HttpStatus
  description?: string
  isArray?: boolean
  isPaginated?: boolean
}

export interface ApiErrorOptions {
  type?: Type<any> | Function
  status: HttpStatus
  description?: string
  schema?: any // For inline schema definitions
}
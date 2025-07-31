// Type-only interfaces for internal use
export interface ValidationErrorDetail {
  field: string
  message: string
}

export interface StandardErrorResponse {
  statusCode: number
  message: string | string[]
  error: string
}

export interface ValidationErrorResponse extends StandardErrorResponse {
  errors?: ValidationErrorDetail[]
}

export interface UnauthorizedErrorResponse {
  statusCode: number
  message: string
  error: string
}

export interface ForbiddenErrorResponse {
  statusCode: number
  message: string
  error: string
}

export interface NotFoundErrorResponse {
  statusCode: number
  message: string
  error: string
}

export interface ConflictErrorResponse {
  statusCode: number
  message: string
  error: string
}
export type EntityType =
  | 'order'
  | 'user'
  | 'driver'
  | 'merchant'
  | 'item'
  | 'admin'

export type FileType =
  | 'receipt'
  | 'profile_image'
  | 'product_image'
  | 'document'
  | 'avatar'
  | 'merchant_images'
  | 'banner'

export interface FileUploadOptions {
  entityType: EntityType
  entityId: string
  fileType: FileType
  customFileName?: string
  allowedTypes?: string[]
  maxSize?: number
}


export interface FileOperationResult {
  success: boolean
  filePath?: string
  fileUrl?: string
  error?: string
}

export interface BatchFileOperationResult {
  results: FileOperationResult[]
  successCount: number
  failureCount: number
}

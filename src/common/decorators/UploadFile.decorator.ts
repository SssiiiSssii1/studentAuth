import {
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  UploadedFile,
  UploadedFiles,
} from '@nestjs/common'

// Generic file type pattern that supports all our file types
const ALL_SUPPORTED_FILE_TYPES =
  /image\/(jpeg|png|gif|webp)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document|octet-stream)|text\/plain/

// Use the highest limit from our validation services (150MB for design assets)
const DEFAULT_MAX_SIZE = 150 * 1024 * 1024 // 150MB

// Single generic decorator for file uploads
export function UploadedSupportedFile({
  required = true,
  maxSize = DEFAULT_MAX_SIZE,
}: { required?: boolean; maxSize?: number } = {}) {
  return UploadedFile(
    new ParseFilePipe({
      fileIsRequired: required,
      validators: [
        new MaxFileSizeValidator({ maxSize }),
        new FileTypeValidator({
          fileType: ALL_SUPPORTED_FILE_TYPES,
        }),
      ],
    }),
  )
}

// Multiple files version
export function UploadedSupportedFiles({
  required = true,
  maxSize = DEFAULT_MAX_SIZE,
}: { maxSize?: number; required?: boolean } = {}) {
  return UploadedFiles(
    new ParseFilePipe({
      fileIsRequired: required,
      validators: [
        new MaxFileSizeValidator({ maxSize }),
        new FileTypeValidator({
          fileType: ALL_SUPPORTED_FILE_TYPES,
        }),
      ],
    }),
  )
}

// Lookup table for supported file extensions
export const extensionLookup: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/gif': 'gif',
  'image/bmp': 'bmp',
  'image/webp': 'webp',
  'image/vnd.microsoft.icon': 'ico',
  'image/tiff': 'tiff',
  'image/svg+xml': 'svg',
} as const;

// Allowed MIME types
export const imageMimeTypes = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/bmp',
  'image/webp',
  'image/vnd.microsoft.icon',
  'image/tiff',
  'image/svg+xml',
] as const;

export const documentMimeTypes = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;

export const allowedMimeTypes = [...imageMimeTypes, ...documentMimeTypes] as const;

// Regular expression to extract MIME type from base64 data URI
export function getFileMimeTypeRegex(): { [Symbol.match](string: string): RegExpMatchArray | null } {
  return /data:([\w\/\-.+]+);?.*?,/;
}

export function getMimeType(base64file: string): string | null {
  const match = base64file.match(getFileMimeTypeRegex());
  return match ? match[1] : null;
}

/**
 * @description Get file extension from MIME type
 * @param {string} mimetype File MIME type
 * @return {string | null} File extension with dot, or null if unsupported
 * @example getExtension("image/png") // .png
 */
export function getExtension(mimetype: string): `.${string}` | null {
  const extension = extensionLookup[mimetype] || null;
  return extension ? `.${extension}` : null;
}

/**
 * @description Converts a base64 URI to a buffer after validating its MIME type
 * @param {string} data Base64 data URI
 * @return {Buffer | null} Buffer of decoded data or null if invalid
 */
export function transformB64ToBuffer(data: string): Buffer | null {
  const mimeType = getMimeType(data);
  if (!mimeType || !allowedMimeTypes.includes(mimeType as any)) return null;
  return Buffer.from(data.split(',')[1], 'base64');
}

/**
 * @description Checks if a string is a valid base64 data URI for supported file types
 * @param {string} data Base64 data URI
 * @return {boolean} True if valid, false otherwise
 */
export function checkIfB64Uri(data: string): boolean {
  const mimeType = getMimeType(data);
  return !!mimeType && allowedMimeTypes.includes(mimeType as any);
}
export function transformB64ImageUriToBuffer(data: string) {
  return Buffer.from(data.replace(/^data:image\/\w+;base64,/, ''), 'base64')
}
export function transformB64AudioUriToBuffer(data: string) {
  return Buffer.from(data.replace(/^data:audio\/\w+;base64,/, ''), 'base64')
}
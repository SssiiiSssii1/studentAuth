export enum UploadEntityType {
  PROGRAM = 'program',
  SESSION = 'session', // for session_thumbnail - entityId should be session ID
  SESSION_MATERIAL = 'session_material', // for session_materials - entityId should be session ID
}

export enum UploadField {
  // Program fields
  COURSE_CARD_PHOTO = 'course_card_photo',
  COURSE_DETAILS_GIF = 'course_details_gif',
  // Session fields  
  SESSION_THUMBNAIL = 'session_thumbnail',
  // Session Material fields
  SESSION_MATERIALS = 'session_materials',
}

export enum FileCategory {
  IMAGE = 'image',
  DOCUMENT = 'document',
  DESIGN_ASSET = 'design_asset',
}

export enum UploadStatus {
  PENDING = 'pending',
  VALIDATED = 'validated',
  REJECTED = 'rejected',
}

export enum SupportedFileType {
  // Images
  JPEG = 'image/jpeg',
  PNG = 'image/png',
  GIF = 'image/gif',
  WEBP = 'image/webp',

  // Documents
  PDF = 'application/pdf',
  DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  DOC = 'application/msword',

  // Design Assets
  OBJ = 'text/plain', // .obj files are detected as text/plain
  BLEND = 'application/octet-stream', // .blend files
  FBX = 'application/octet-stream', // .fbx files
}

export enum StorageLocation {
  IMAGES = 'images',
  DOCUMENTS = 'documents',
  DESIGN_ASSETS = 'design-assets',
}

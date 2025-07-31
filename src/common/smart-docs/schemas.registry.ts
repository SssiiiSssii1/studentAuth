/**
 * Central registry for all response schemas
 * This ensures all schemas are registered with Swagger/NestJS
 */

// Import all response schemas to ensure they're registered
// NOTE: Temporarily removed schema class imports to use inline schemas instead
// export { TagResponseSchema } from '@modules/tags/dtos/tag-response.schema'
// export { SessionResponseSchema } from '@modules/sessions/dtos/session-response.schema'
export { ProgramResponseSchema } from '@modules/programs/dtos/program-response.schema'
export { AnnouncementResponseSchema } from '@modules/announcements/dtos/announcement-response.schema'
export { ScheduledSessionResponseSchema } from '@modules/scheduled-sessions/dtos/scheduled-session-response.schema'
export { ScheduledProgramResponseSchema } from '@modules/scheduled-programs/dtos/scheduled-program-response.schema'
export { InstructorResponseSchema } from '@modules/instructors/dtos/instructor-response.schema'
export { AdminResponseSchema, AdminPaginatedResponseDto } from '@modules/admin/dtos'
export { AnnouncementPaginatedResponseDto } from '@modules/announcements/dtos'
export { InstructorPaginatedResponseDto } from '@modules/instructors/dtos'
export { TagResponseSchema, TagPaginatedResponseDto } from '@modules/tags/dtos'
export { SessionResponseSchema, SessionPaginatedResponseDto } from '@modules/sessions/dtos'
export { SessionMaterialResponseSchema, SessionMaterialPaginatedResponseDto, VideoItemSchema, LinkItemSchema, FileItemSchema } from '@modules/session-materials/dtos'

// Error response schemas - now using inline schemas to avoid registration issues
// Removed DTO exports: ValidationErrorResponseDto, StandardErrorResponseDto, etc.
// These are now handled with inline schemas in decorators and services
/**
 * Type for storage locations
 */
export type StorageLocationsType = string

/**
 * Enum for predefined storage locations
 * Used to organize files by purpose
 */
export const StorageLocationsEnum = {
  DEFAULT_CONTAINER: 'default',
  PROFILE_IMAGES: 'profile-images',
  PRODUCT_IMAGES: 'product-images',
  DOCUMENTS: 'documents',
  TEMP: 'temp',
} as const

/**
 * Enum for storage provider types
 * Defines supported storage backends
 */
export enum StorageProviderType {
  S3 = 's3',
  LOCAL = 'local',
}

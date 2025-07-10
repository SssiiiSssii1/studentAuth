import * as path from 'path'
import { StorageLocationsType } from './storage.constants'

/**
 * Utility functions for storage-related operations
 */
export class StorageUtils {
    /**
     * Sanitize file name to prevent path traversal attacks
     * @param fileName - The file name to sanitize
     * @returns Sanitized file name
     * @throws Error if file name contains invalid characters
     */
    static sanitizeFileName(fileName: string): string {
        if (!fileName || typeof fileName !== 'string') {
            throw new Error('Invalid file name')
        }
        // Remove any path traversal attempts and invalid characters
        const sanitized = path.basename(fileName.replace(/(\.\.\/|\.\.\\)/g, ''))
        if (
            !sanitized ||
            sanitized.includes('..') ||
            sanitized.includes('/') ||
            sanitized.includes('\\')
        ) {
            throw new Error('Invalid file name: contains forbidden characters or paths')
        }
        return sanitized
    }

    /**
     * Remove storage location prefix from file name
     * @param fileName - The file name
     * @param storageLocation - The storage location
     * @returns File name without prefix
     */
    static removeStoragePrefix(fileName: string, storageLocation: StorageLocationsType): string {
        if (fileName.startsWith(`${storageLocation}/`)) {
            return fileName.substring(storageLocation.length + 1)
        }
        return fileName
    }

    /**
     * Construct local file path
     * @param basePath - Base storage path
     * @param storageLocation - Storage location
     * @param fileName - File name
     * @returns Full file path
     */
    static getLocalFilePath(
        basePath: string,
        storageLocation: StorageLocationsType,
        fileName: string,
    ): string {
        return path.join(basePath, storageLocation, fileName)
    }

    /**
     * Generate a simple token for local storage signed URLs
     * @returns Random token
     */
    static generateToken(): string {
        return Math.random().toString(36).substring(2) + Date.now().toString(36)
    }
}

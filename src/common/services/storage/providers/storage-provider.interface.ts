import { Readable } from 'stream'
import { StorageLocationsType } from '../storage.constants'

/**
 * Interface for storage providers
 * Defines the contract for storage operations across different backends (e.g., Azure, AWS, Google Cloud, Local)
 */
export interface StorageProvider {
    /**
     * Initialize the storage provider
     * @throws Error if initialization fails
     */
    initialize(): Promise<void>

    /**
     * Delete a file from storage
     * @param identifier - File identifier
     * @param storageLocation - Storage location
     * @returns True if deleted, false if file doesn't exist
     */
    deleteFile(identifier: string, storageLocation: StorageLocationsType): Promise<boolean>

    /**
     * Check if a file exists in storage
     * @param fileName - File name
     * @param storageLocation - Storage location
     * @returns True if file exists
     */
    fileExists(fileName: string, storageLocation: StorageLocationsType): Promise<boolean>

    /**
     * Read a file from storage into a buffer
     * @param identifier - File identifier
     * @param storageLocation - Storage location
     * @returns File content as buffer
     * @throws Error if file doesn't exist or read fails
     */
    readFileToBuffer(identifier: string, storageLocation: StorageLocationsType): Promise<Buffer>

    /**
     * Read a file from storage as a stream
     * @param identifier - File identifier
     * @param storageLocation - Storage location
     * @returns Readable stream
     * @throws Error if file doesn't exist or read fails
     */
    readFileToStream(identifier: string, storageLocation: StorageLocationsType): Promise<Readable>

    /**
     * Write a buffer to storage
     * @param fileName - File name
     * @param data - File content
     * @param storageLocation - Storage location
     * @param mimeType - MIME type of the file
     * @returns File identifier or path
     * @throws Error if write fails
     */
    writeFileFromBuffer(
        fileName: string,
        data: Buffer,
        storageLocation: StorageLocationsType,
        mimeType: string,
    ): Promise<string>

    /**
     * Write a stream to storage
     * @param fileName - File name
     * @param data - Readable stream
     * @param contentType - MIME type of the file
     * @param storageLocation - Storage location
     * @returns File identifier or path
     * @throws Error if write fails
     */
    writeFileFromStream(
        fileName: string,
        data: Readable,
        contentType: string,
        storageLocation: StorageLocationsType,
    ): Promise<string>

    /**
     * Generate a signed URL for uploading a file
     * @param fileName - File name
     * @param storageLocation - Storage location
     * @param expiresInMinutes - URL expiration time in minutes
     * @returns Signed URL
     */
    generateSignedUrlForUpload(
        fileName: string,
        storageLocation: StorageLocationsType,
        expiresInMinutes?: number,
    ): Promise<string>

    /**
     * Get a public URL for a file
     * @param fileName - File name
     * @param storageLocation - Storage location
     * @returns Public URL
     */
    getPublicFileUrl(fileName: string, storageLocation: StorageLocationsType): Promise<string>

    /**
     * Generate a signed URL for downloading a file
     * @param fileName - File name
     * @param storageLocation - Storage location
     * @param expiresInMinutes - URL expiration time in minutes
     * @returns Signed URL or null if file doesn't exist
     */
    generateSignedUrl(
        fileName: string,
        storageLocation: StorageLocationsType,
        expiresInMinutes?: number,
    ): Promise<string | null>

    /**
     * Get the base URL for a storage location
     * @param storageLocation - Storage location
     * @returns Base URL
     */
    getStorageBaseUrl(storageLocation: StorageLocationsType): string
}

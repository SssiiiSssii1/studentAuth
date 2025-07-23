import { Injectable, Logger } from '@nestjs/common'
import { Readable } from 'stream'
import { CustomConfigService } from '../../config/config.service'
import {
    BatchFileOperationResult,
    FileOperationResult,
    FileUploadOptions,
} from '../../interfaces/storage.interfaces'
import { S3StorageProvider } from './providers/s3-storage.provider'
import { StorageProvider } from './providers/storage-provider.interface'
import {
    StorageLocationsEnum,
    StorageLocationsType,
    StorageProviderType,
} from './storage.constants'

const defaultLocation: StorageLocationsType =
    StorageLocationsEnum.DEFAULT_CONTAINER

@Injectable()
export class StorageService {
    private readonly logger = new Logger(StorageService.name)
    private provider: StorageProvider
    private metrics: { [key: string]: number } = {}

    constructor(private readonly configService: CustomConfigService) {
        this.initializeStorageProvider()
    }

    /**
     * Initialize the S3 storage provider (MinIO for dev, AWS S3 for prod)
     * Automatically switches based on NODE_ENV
     */
    private initializeStorageProvider(): void {
        const storageType = StorageProviderType.S3
        const nodeEnv = this.configService.getAppEnv()

        this.logger.log(
            `Initializing S3-compatible storage provider: ${storageType}`,
        )
        this.logger.log(
            `Environment: ${nodeEnv} (${nodeEnv === 'DEV' ? 'MinIO' : 'AWS S3'})`,
        )

        try {
            // Always use S3-compatible provider (MinIO for dev, AWS S3 for prod)
            this.provider = new S3StorageProvider(this.configService)

            this.provider
                .initialize()
                .then(() => {
                    this.logger.log(
                        `Storage provider initialized successfully (${nodeEnv === 'DEV' ? 'MinIO' : 'AWS S3'})`,
                    )
                })
                .catch((error: Error) => {
                    this.logger.error('Failed to initialize storage provider', error)
                    throw error
                })
        } catch (error) {
            this.logger.error('Failed to create storage provider', error)
            throw error
        }
    }

    async uploadFile(
        file: Express.Multer.File,
        options: FileUploadOptions & {
            location: StorageLocationsType
            allowedTypes?: string[]
            maxSize?: number
        },
    ): Promise<FileOperationResult> {
        const start = Date.now()

        try {
            // Validate file if validation options are provided
            if (options.allowedTypes || options.maxSize) {
                const validation = this.validateFile(file, {
                    allowedTypes: options.allowedTypes || [],
                    maxSize: options.maxSize || Number.MAX_SAFE_INTEGER,
                })

                if (!validation.success) {
                    return validation
                }
            }

            const fileName =
                options.customFileName ||
                this.generateFileName(
                    file.originalname,
                    options.entityType,
                    options.entityId,
                    options.fileType,
                )

            const filePath = await this.provider.writeFileFromBuffer(
                fileName,
                file.buffer,
                options.location,
                file.mimetype,
            )

            const fileUrl = await this.provider.generateSignedUrl(
                filePath,
                options.location,
                5760,
            ) // 4 days

            this.metrics[`upload_${options.entityType}_${options.fileType}`] =
                (this.metrics[`upload_${options.entityType}_${options.fileType}`] ||
                    0) +
                (Date.now() - start)

            this.logger.log(
                `📤 File uploaded: ${options.entityType}:${options.entityId} → ${filePath}`,
            )

            return {
                success: true,
                filePath,
                fileUrl: fileUrl || undefined,
            }
        } catch (error: any) {
            this.logger.error(
                `❌ File upload failed for ${options.entityType}:${options.entityId}`,
                error,
            )
            return {
                success: false,
                error: error.message || 'Upload failed',
            }
        }
    }

    async uploadFiles(
        files: Express.Multer.File[],
        options: FileUploadOptions & {
            location: StorageLocationsType
            allowedTypes?: string[]
            maxSize?: number
        },
    ): Promise<BatchFileOperationResult> {
        const promises = files.map((file, index) =>
            this.uploadFile(file, {
                ...options,
                customFileName: options.customFileName
                    ? `${options.customFileName}_${index}`
                    : undefined,
            }),
        )

        const results = await Promise.allSettled(promises)
        const fileResults = results.map(result =>
            result.status === 'fulfilled'
                ? result.value
                : { success: false, error: 'Upload failed' },
        )

        const successCount = fileResults.filter(r => r.success).length
        const failureCount = fileResults.length - successCount

        this.logger.log(
            `📤 Batch upload: ${successCount}/${files.length} files uploaded for ${options.entityType}:${options.entityId}`,
        )

        return {
            results: fileResults,
            successCount,
            failureCount,
        }
    }

    async getFileUrl(
        filePath: string,
        location: StorageLocationsType,
        expiresInMinutes = 5760,
    ): Promise<string | null> {
        try {
            if (!filePath) return null

            return await this.provider.generateSignedUrl(
                filePath,
                location,
                expiresInMinutes,
            )
        } catch (error: any) {
            this.logger.error(`❌ File URL generation failed: ${filePath}`, error)
            return null
        }
    }

    async getFileUrls(
        filePaths: string[],
        location: StorageLocationsType,
        expiresInMinutes = 5760,
    ): Promise<(string | null)[]> {
        const promises = filePaths.map(path =>
            this.getFileUrl(path, location, expiresInMinutes),
        )
        return Promise.all(promises)
    }

    async attachUrlsToEntities<T extends Record<string, any>>(
        entities: T[],
        pathField: keyof T,
        urlField: keyof T,
        location: StorageLocationsType,
    ): Promise<T[]> {
        if (!entities || entities.length === 0) {
            return entities
        }

        // Collect all file paths
        const filePaths = entities
            .filter(entity => entity[pathField])
            .map(entity => entity[pathField] as string)

        if (filePaths.length === 0) {
            return entities
        }

        // Get URLs in batch
        const urls = await this.getFileUrls(filePaths, location)
        const urlMap = new Map<string, string | null>()

        filePaths.forEach((path, index) => {
            urlMap.set(path, urls[index])
        })

        // Attach URLs to entities
        entities.forEach(entity => {
            if (entity[pathField]) {
                (entity as any)[urlField] =
                    urlMap.get(entity[pathField] as string) || null
            }
        })

        this.logger.debug(`🔗 URLs attached to ${entities.length} entities`)

        return entities
    }

    // 🗑️ UNIVERSAL FILE DELETION (Single)
    async deleteEntityFile(
        filePath: string,
        location: StorageLocationsType,
    ): Promise<boolean> {
        try {
            const result = await this.provider.deleteFile(filePath, location)

            if (result) {
                this.logger.log(`🗑️ File deleted: ${filePath}`)
            }

            return result
        } catch (error: any) {
            this.logger.error(`❌ File deletion failed: ${filePath}`, error)
            return false
        }
    }

    // 🗑️ UNIVERSAL BATCH FILE DELETION
    async deleteEntityFiles(
        filePaths: string[],
        location: StorageLocationsType,
    ): Promise<number> {
        const promises = filePaths.map(path =>
            this.deleteEntityFile(path, location),
        )
        const results = await Promise.allSettled(promises)

        const successCount = results.filter(
            result => result.status === 'fulfilled' && result.value === true,
        ).length

        this.logger.log(
            `🗑️ Batch delete: ${successCount}/${filePaths.length} files deleted`,
        )
        return successCount
    }

    // 📊 UNIVERSAL FILE INFO
    async getFileInfo(filePath: string, location: StorageLocationsType) {
        try {
            const exists = await this.provider.fileExists(filePath, location)
            if (!exists) {
                return { exists: false }
            }

            const url = await this.getFileUrl(filePath, location)

            return {
                exists: true,
                url,
            }
        } catch (error: any) {
            this.logger.error(`❌ File info retrieval failed: ${filePath}`, error)
            return { exists: false, error: error.message }
        }
    }

    // 🎯 SMART UPLOAD WITH ENTITY UPDATE PREPARATION
    async uploadAndPrepareEntityUpdate(
        file: Express.Multer.File,
        options: FileUploadOptions & {
            location: StorageLocationsType
            allowedTypes?: string[]
            maxSize?: number
            pathPattern?: string
        },
    ) {
        const uploadResult = await this.uploadFile(file, options)

        if (!uploadResult.success || !uploadResult.filePath) {
            return { uploadResult, entityUpdate: null }
        }

        if (!options.pathPattern) {
            return { uploadResult, entityUpdate: null }
        }

        const entityUpdate: any = {
            [options.pathPattern]: uploadResult.filePath,
        }

        return {
            uploadResult,
            entityUpdate,
        }
    }

    /**
     * Delete a file from storage
     */
    async deleteFile(
        identifier: string,
        storageLocation: StorageLocationsType = defaultLocation,
    ): Promise<boolean> {
        const start = Date.now()
        try {
            const result = await this.provider.deleteFile(identifier, storageLocation)
            this.metrics[`delete_${storageLocation}`] =
                (this.metrics[`delete_${storageLocation}`] || 0) + (Date.now() - start)
            if (result) {
                this.logger.log(
                    `Successfully deleted ${identifier} from ${storageLocation}`,
                )
            } else {
                this.logger.warn(
                    `File ${identifier} did not exist in ${storageLocation}`,
                )
            }
            return result
        } catch (error) {
            this.logger.error(
                `Failed to delete ${identifier} from ${storageLocation}`,
                error,
            )
            return false
        }
    }

    /**
     * Check if a file exists in storage
     */
    async fileExists(
        fileName: string,
        storageLocation: StorageLocationsType = defaultLocation,
    ): Promise<boolean> {
        return this.provider.fileExists(fileName, storageLocation)
    }

    /**
     * Read a file from storage into a buffer
     */
    async readFileToBuffer(
        identifier: string,
        storageLocation: StorageLocationsType = defaultLocation,
    ): Promise<Buffer> {
        const start = Date.now()
        try {
            const buffer = await this.provider.readFileToBuffer(
                identifier,
                storageLocation,
            )
            this.metrics[`read_buffer_${storageLocation}`] =
                (this.metrics[`read_buffer_${storageLocation}`] || 0) +
                (Date.now() - start)
            return buffer
        } catch (error) {
            this.logger.error(
                `Failed to read ${identifier} from ${storageLocation}`,
                error,
            )
            throw error
        }
    }

    /**
     * Read a file from storage as a stream
     */
    async readFileToStream(
        identifier: string,
        storageLocation: StorageLocationsType = defaultLocation,
    ): Promise<Readable> {
        const start = Date.now()
        try {
            const stream = await this.provider.readFileToStream(
                identifier,
                storageLocation,
            )
            this.metrics[`read_stream_${storageLocation}`] =
                (this.metrics[`read_stream_${storageLocation}`] || 0) +
                (Date.now() - start)
            return stream
        } catch (error) {
            this.logger.error(
                `Failed to stream ${identifier} from ${storageLocation}`,
                error,
            )
            throw error
        }
    }

    /**
     * Write a buffer to storage
     */
    async writeFileFromBuffer(
        fileName: string,
        data: Buffer,
        storageLocation: StorageLocationsType = defaultLocation,
        mimeType: string,
    ): Promise<string> {
        const start = Date.now()
        try {
            const result = await this.provider.writeFileFromBuffer(
                fileName,
                data,
                storageLocation,
                mimeType,
            )
            this.metrics[`write_buffer_${storageLocation}`] =
                (this.metrics[`write_buffer_${storageLocation}`] || 0) +
                (Date.now() - start)
            this.logger.debug(`Uploaded ${fileName} to ${storageLocation}`)
            return result
        } catch (error) {
            this.logger.error(
                `Failed to write ${fileName} to ${storageLocation}`,
                error,
            )
            throw error
        }
    }

    /**
     * Write a stream to storage
     */
    async writeFileFromStream(
        fileName: string,
        data: Readable,
        contentType: string,
        storageLocation: StorageLocationsType = defaultLocation,
    ): Promise<string> {
        const start = Date.now()
        try {
            const result = await this.provider.writeFileFromStream(
                fileName,
                data,
                contentType,
                storageLocation,
            )
            this.metrics[`write_stream_${storageLocation}`] =
                (this.metrics[`write_stream_${storageLocation}`] || 0) +
                (Date.now() - start)
            this.logger.debug(`Uploaded ${fileName} to ${storageLocation}`)
            return result
        } catch (error) {
            this.logger.error(
                `Failed to write stream ${fileName} to ${storageLocation}`,
                error,
            )
            throw error
        }
    }

    /**
     * Generate a signed URL for uploading a file
     */
    async generateSignedUrlForUpload(
        fileName: string,
        storageLocation: StorageLocationsType = defaultLocation,
        expiresInMinutes = 10,
    ): Promise<string> {
        return this.provider.generateSignedUrlForUpload(
            fileName,
            storageLocation,
            expiresInMinutes,
        )
    }

    /**
     * Get a public URL for a file (using signed URL for security)
     */
    async getPublicFileUrl(
        fileName: string,
        storageLocation: StorageLocationsType = defaultLocation,
    ): Promise<string> {
        const signedUrl = await this.provider.generateSignedUrl(
            fileName,
            storageLocation,
            5760,
        ) // 4 days
        return signedUrl || ''
    }

    /**
     * Generate a signed URL for downloading a file
     * This is the primary method for secure file access
     */
    async generateSignedUrl(
        fileName: string,
        storageLocation: StorageLocationsType = defaultLocation,
        expiresInMinutes = 5760, // 4 days default
    ): Promise<string | null> {
        if (!fileName) return null
        return this.provider.generateSignedUrl(
            fileName,
            storageLocation,
            expiresInMinutes,
        )
    }

    /**
     * Get the base URL for a storage location
     */
    getStorageBaseUrl(storageLocation: StorageLocationsType): string {
        return this.provider.getStorageBaseUrl(storageLocation)
    }

    /**
     * Get storage operation metrics
     * @returns Metrics object with operation latencies
     */
    getMetrics(): { [key: string]: number } {
        return { ...this.metrics }
    }

    // ================== PRIVATE HELPER METHODS ==================

    /**
     * Validate file based on configuration
     */
    private validateFile(
        file: Express.Multer.File,
        config: { allowedTypes: string[]; maxSize: number },
    ): FileOperationResult {
        // Check file size
        if (config.maxSize && file.size > config.maxSize) {
            return {
                success: false,
                error: `File size exceeds ${config.maxSize / (1024 * 1024)}MB limit`,
            }
        }

        // Check file type
        if (config.allowedTypes && !config.allowedTypes.includes(file.mimetype)) {
            return {
                success: false,
                error: `Invalid file type. Allowed: ${config.allowedTypes.join(', ')}`,
            }
        }

        // Check filename
        if (!file.originalname || file.originalname.length > 255) {
            return {
                success: false,
                error: 'Invalid filename',
            }
        }

        return { success: true }
    }

    /**
     * Generate filename based on entity and file type
     */
    private generateFileName(
        originalName: string,
        entityType: string,
        entityId: string,
        fileType: string,
    ): string {
        const timestamp = Date.now()
        const extension = originalName.split('.').pop() || 'file'
        return `${entityType}_${fileType}_${entityId}_${timestamp}.${extension}`
    }
}

import {
    DeleteObjectCommand,
    GetObjectCommand,
    HeadObjectCommand,
    PutObjectCommand,
    S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { Logger } from '@nestjs/common'
import { Readable } from 'stream'
import { CustomConfigService } from '../../../config/config.service'
import { StorageLocationsType } from '../storage.constants'
import { StorageUtils } from '../storage.utils'
import { StorageProvider } from './storage-provider.interface'

/**
 * S3-compatible storage provider supporting both AWS S3 and MinIO
 * Automatically switches between S3 and MinIO based on NODE_ENV
 * - Production: Uses AWS S3
 * - Development: Uses MinIO (S3-compatible)
 */
export class S3StorageProvider implements StorageProvider {
    private readonly logger = new Logger(S3StorageProvider.name)
    private s3Client: S3Client
    private bucketName: string
    private region: string
    private endpoint?: string
    private isMinIO: boolean

    constructor(private readonly configService: CustomConfigService) {
        this.isMinIO = this.configService.getAppEnv() === 'DEV'
        this.initializeS3Client()
    }

    /**
     * Initialize S3 client with appropriate configuration for AWS S3 or MinIO
     */
    private initializeS3Client(): void {
        this.bucketName = this.configService.getS3BucketName()
        this.region = this.configService.getS3Region()

        if (this.isMinIO) {
            this.endpoint = this.configService.getS3_ENDPOINT()
            this.logger.log(`Initializing MinIO client with endpoint: ${this.endpoint}`)

            this.s3Client = new S3Client({
                endpoint: this.endpoint,
                region: this.region,
                credentials: {
                    accessKeyId: this.configService.getS3AccessKeyId(),
                    secretAccessKey: this.configService.getS3SecretAccessKey(),
                },
                forcePathStyle: true, // Required for MinIO
            })
        } else {
            // AWS S3 configuration for production
            this.logger.log(`Initializing AWS S3 client for region: ${this.region}`)

            this.s3Client = new S3Client({
                region: this.region,
                credentials: {
                    accessKeyId: this.configService.getS3AccessKeyId(),
                    secretAccessKey: this.configService.getS3SecretAccessKey(),
                },
            })
        }
    }

    /**
     * Initialize the storage provider
     */
    async initialize(): Promise<void> {
        try {
            // Test connection by checking if bucket exists
            await this.s3Client
                .send(
                    new HeadObjectCommand({
                        Bucket: this.bucketName,
                        Key: 'test-connection',
                    }),
                )
                .catch(() => {
                    // It's okay if the test object doesn't exist, we just want to verify bucket access
                })

            this.logger.log(
                `${this.isMinIO ? 'MinIO' : 'AWS S3'} storage provider initialized successfully`,
            )
        } catch (error) {
            this.logger.error(
                `Failed to initialize ${this.isMinIO ? 'MinIO' : 'AWS S3'} storage provider`,
                error,
            )
            throw error
        }
    }

    /**
     * Delete a file from S3/MinIO
     */
    async deleteFile(identifier: string, storageLocation: StorageLocationsType): Promise<boolean> {
        const key = this.buildObjectKey(identifier, storageLocation)

        try {
            await this.s3Client.send(
                new DeleteObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                }),
            )

            this.logger.log(`Successfully deleted ${key} from ${this.bucketName}`)
            return true
        } catch (error) {
            this.logger.error(`Failed to delete ${key} from ${this.bucketName}`, error)
            return false
        }
    }

    /**
     * Check if a file exists in S3/MinIO
     */
    async fileExists(fileName: string, storageLocation: StorageLocationsType): Promise<boolean> {
        const key = this.buildObjectKey(fileName, storageLocation)

        try {
            await this.s3Client.send(
                new HeadObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                }),
            )
            return true
        } catch (error) {
            if ((error as any).name === 'NotFound' || (error as any).$metadata?.httpStatusCode === 404) {
                return false
            }
            this.logger.error(`Error checking if file exists: ${key}`, error)
            return false
        }
    }

    /**
     * Read a file from S3/MinIO into a buffer
     */
    async readFileToBuffer(
        identifier: string,
        storageLocation: StorageLocationsType,
    ): Promise<Buffer> {
        const key = this.buildObjectKey(identifier, storageLocation)

        try {
            const response = await this.s3Client.send(
                new GetObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                }),
            )

            if (!response.Body) {
                throw new Error(`File ${key} has no content`)
            }

            const chunks: Uint8Array[] = []
            const stream = response.Body as Readable

            return new Promise((resolve, reject) => {
                stream.on('data', chunk => chunks.push(chunk))
                stream.on('end', () => resolve(Buffer.concat(chunks)))
                stream.on('error', reject)
            })
        } catch (error) {
            this.logger.error(`Failed to read file ${key} to buffer`, error)
            throw error
        }
    }

    /**
     * Read a file from S3/MinIO as a stream
     */
    async readFileToStream(
        identifier: string,
        storageLocation: StorageLocationsType,
    ): Promise<Readable> {
        const key = this.buildObjectKey(identifier, storageLocation)

        try {
            const response = await this.s3Client.send(
                new GetObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                }),
            )

            if (!response.Body) {
                throw new Error(`File ${key} has no content`)
            }

            return response.Body as Readable
        } catch (error) {
            this.logger.error(`Failed to read file ${key} as stream`, error)
            throw error
        }
    }

    /**
     * Write a buffer to S3/MinIO
     */
    async writeFileFromBuffer(
        fileName: string,
        data: Buffer,
        storageLocation: StorageLocationsType,
        mimeType: string,
    ): Promise<string> {
        const key = this.buildObjectKey(fileName, storageLocation)

        try {
            await this.s3Client.send(
                new PutObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                    Body: data,
                    ContentType: mimeType,
                    ContentLength: data.length,
                }),
            )

            this.logger.debug(`Successfully uploaded ${key} to ${this.bucketName}`)
            return key
        } catch (error) {
            this.logger.error(`Failed to upload ${key} to ${this.bucketName}`, error)
            throw error
        }
    }

    /**
     * Write a stream to S3/MinIO
     */
    async writeFileFromStream(
        fileName: string,
        data: Readable,
        contentType: string,
        storageLocation: StorageLocationsType,
    ): Promise<string> {
        const key = this.buildObjectKey(fileName, storageLocation)

        try {
            // Use stream directly with S3 (more efficient)
            await this.s3Client.send(
                new PutObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                    Body: data,
                    ContentType: contentType,
                }),
            )

            this.logger.debug(`Successfully uploaded ${key} to ${this.bucketName}`)
            return key
        } catch (error) {
            this.logger.error(`Failed to upload stream ${key} to ${this.bucketName}`, error)
            throw error
        }
    }

    /**
     * Generate a signed URL for uploading a file
     */
    async generateSignedUrlForUpload(
        fileName: string,
        storageLocation: StorageLocationsType,
        expiresInMinutes = 10,
    ): Promise<string> {
        const key = this.buildObjectKey(fileName, storageLocation)

        try {
            const command = new PutObjectCommand({
                Bucket: this.bucketName,
                Key: key,
            })

            const signedUrl = await getSignedUrl(this.s3Client, command, {
                expiresIn: expiresInMinutes * 60,
            })

            return signedUrl
        } catch (error) {
            this.logger.error(`Failed to generate signed upload URL for ${key}`, error)
            throw error
        }
    }

    /**
     * Get a public URL for a file
     */
    async getPublicFileUrl(fileName: string, storageLocation: StorageLocationsType): Promise<string> {
        const key = this.buildObjectKey(fileName, storageLocation)

        if (this.isMinIO) {
            // For MinIO, construct the URL manually
            const baseUrl = this.endpoint || 'http://localhost:9000'
            return `${baseUrl}/${this.bucketName}/${key}`
        } else {
            // For AWS S3, construct the standard S3 URL
            return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`
        }
    }

    /**
     * Generate a signed URL for downloading a file
     */
    async generateSignedUrl(
        fileName: string,
        storageLocation: StorageLocationsType,
        expiresInMinutes = 20,
    ): Promise<string | null> {
        if (!fileName) return null

        const key = this.buildObjectKey(fileName, storageLocation)

        try {
            // Check if file exists first
            if (!(await this.fileExists(fileName, storageLocation))) {
                return null
            }

            const command = new GetObjectCommand({
                Bucket: this.bucketName,
                Key: key,
            })

            const signedUrl = await getSignedUrl(this.s3Client, command, {
                expiresIn: expiresInMinutes * 60,
            })

            return signedUrl
        } catch (error) {
            this.logger.error(`Failed to generate signed download URL for ${key}`, error)
            return null
        }
    }

    /**
     * Get the base URL for a storage location
     */
    getStorageBaseUrl(storageLocation: StorageLocationsType): string {
        if (this.isMinIO) {
            const baseUrl = this.endpoint || 'http://localhost:9000'
            return `${baseUrl}/${this.bucketName}/${storageLocation}`
        } else {
            return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${storageLocation}`
        }
    }

    /**
     * Build the S3 object key from filename and storage location
     */
    private buildObjectKey(fileName: string, storageLocation: StorageLocationsType): string {
        const sanitizedFileName = StorageUtils.sanitizeFileName(fileName)
        return `${storageLocation}/${sanitizedFileName}`
    }
}

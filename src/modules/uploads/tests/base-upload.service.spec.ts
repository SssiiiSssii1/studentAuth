import { FileCategory, StorageLocation, SupportedFileType } from '@common/enums'
import { StorageService } from '@common/services'
import { Test, TestingModule } from '@nestjs/testing'
import { UploadRepository } from '../repositories/upload.repository'
import { BaseUploadService, FileValidationConfig } from '../services/base-upload.service'

// Create a concrete implementation for testing
class TestUploadService extends BaseUploadService {
  getValidationConfig(): FileValidationConfig {
    return {
      category: FileCategory.IMAGE,
      allowedTypes: [SupportedFileType.JPEG, SupportedFileType.PNG],
      maxSizeBytes: 5 * 1024 * 1024, // 5MB
      storageLocation: StorageLocation.IMAGES,
    }
  }
}

describe('BaseUploadService', () => {
  let service: TestUploadService
  let mockStorageService: any
  let mockUploadRepository: any

  beforeEach(async () => {
    mockStorageService = {
      readFileToBuffer: jest.fn(),
      generateSignedUrlForUpload: jest.fn(),
    }

    mockUploadRepository = {
      findDuplicatesByHash: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TestUploadService,
        {
          provide: StorageService,
          useValue: mockStorageService,
        },
        {
          provide: UploadRepository,
          useValue: mockUploadRepository,
        },
      ],
    }).compile()

    service = module.get<TestUploadService>(TestUploadService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('validateFile', () => {
    it('should validate a valid JPEG file successfully', async () => {
      const filePath = 'test.jpg'
      const mockBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0]) // JPEG magic bytes

      mockStorageService.readFileToBuffer.mockResolvedValue(mockBuffer)

      const result = await service.validateFile(filePath)

      expect(result.isValid).toBe(true)
      expect(result.fileType).toBe(SupportedFileType.JPEG)
      expect(result.fileSize).toBe(4)
      expect(result.category).toBe(FileCategory.IMAGE)
      expect(result.hash).toBeDefined()
    })

    it('should reject file that exceeds size limit', async () => {
      const filePath = 'large.jpg'
      const mockBuffer = Buffer.alloc(6 * 1024 * 1024) // 6MB buffer

      mockStorageService.readFileToBuffer.mockResolvedValue(mockBuffer)

      const result = await service.validateFile(filePath)

      expect(result.isValid).toBe(false)
      expect(result.reason).toContain('exceeds limit')
    })

    it('should reject unsupported file type', async () => {
      const filePath = 'test.txt'
      const mockBuffer = Buffer.from('plain text content')

      mockStorageService.readFileToBuffer.mockResolvedValue(mockBuffer)

      const result = await service.validateFile(filePath)

      expect(result.isValid).toBe(false)
      expect(result.reason).toContain('Could not determine file type')
    })

    it('should handle validation errors', async () => {
      const filePath = 'error.jpg'

      mockStorageService.readFileToBuffer.mockRejectedValue(new Error('Storage error'))

      const result = await service.validateFile(filePath)

      expect(result.isValid).toBe(false)
      expect(result.reason).toContain('Validation error')
    })
  })

  describe('generatePresignedUrl', () => {
    it('should generate presigned URL successfully', async () => {
      const fileName = 'test.jpg'
      const uploadId = 'upload-123'
      const expectedUrl = 'https://presigned-url.com/test'

      mockStorageService.generateSignedUrlForUpload.mockResolvedValue(expectedUrl)

      const result = await service.generatePresignedUrl(fileName, uploadId)

      expect(result).toBe(expectedUrl)
      expect(mockStorageService.generateSignedUrlForUpload).toHaveBeenCalledWith(
        `images/${uploadId}.jpg`,
        StorageLocation.IMAGES,
        15,
      )
    })
  })

  describe('checkDuplicateByHash', () => {
    it('should return true when duplicate exists', async () => {
      const hash = 'test-hash-123'

      mockUploadRepository.findDuplicatesByHash.mockResolvedValue([{ id: '1' }])

      const result = await service.checkDuplicateByHash(hash)

      expect(result).toBe(true)
      expect(mockUploadRepository.findDuplicatesByHash).toHaveBeenCalledWith(hash)
    })

    it('should return false when no duplicate exists', async () => {
      const hash = 'unique-hash-456'

      mockUploadRepository.findDuplicatesByHash.mockResolvedValue([])

      const result = await service.checkDuplicateByHash(hash)

      expect(result).toBe(false)
    })
  })
})

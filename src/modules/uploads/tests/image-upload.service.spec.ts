import { FileCategory, StorageLocation, SupportedFileType } from '@common/enums'
import { StorageService } from '@common/services'
import { Test, TestingModule } from '@nestjs/testing'
import { UploadRepository } from '../repositories/upload.repository'
import { ImageUploadService } from '../services/image-upload.service'

describe('ImageUploadService', () => {
  let service: ImageUploadService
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
        ImageUploadService,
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

    service = module.get<ImageUploadService>(ImageUploadService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('getValidationConfig', () => {
    it('should return correct validation config for images', () => {
      const config = service.getValidationConfig()

      expect(config.category).toBe(FileCategory.IMAGE)
      expect(config.allowedTypes).toContain(SupportedFileType.JPEG)
      expect(config.allowedTypes).toContain(SupportedFileType.PNG)
      expect(config.allowedTypes).toContain(SupportedFileType.GIF)
      expect(config.allowedTypes).toContain(SupportedFileType.WEBP)
      expect(config.maxSizeBytes).toBe(15 * 1024 * 1024) // 15MB
      expect(config.storageLocation).toBe(StorageLocation.IMAGES)
    })
  })

  describe('validateFile', () => {
    it('should validate a PNG image successfully', async () => {
      const filePath = 'test.png'
      const mockBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47]) // PNG magic bytes

      mockStorageService.readFileToBuffer.mockResolvedValue(mockBuffer)

      const result = await service.validateFile(filePath)

      expect(result.isValid).toBe(true)
      expect(result.fileType).toBe(SupportedFileType.PNG)
      expect(result.category).toBe(FileCategory.IMAGE)
    })

    it('should validate a JPEG image successfully', async () => {
      const filePath = 'test.jpg'
      const mockBuffer = Buffer.from([0xff, 0xd8, 0xff]) // JPEG magic bytes

      mockStorageService.readFileToBuffer.mockResolvedValue(mockBuffer)

      const result = await service.validateFile(filePath)

      expect(result.isValid).toBe(true)
      expect(result.fileType).toBe(SupportedFileType.JPEG)
      expect(result.category).toBe(FileCategory.IMAGE)
    })
  })
})

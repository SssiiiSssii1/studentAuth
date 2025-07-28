import { FileCategory, StorageLocation, SupportedFileType } from '@common/enums'
import { StorageService } from '@common/services'
import { Test, TestingModule } from '@nestjs/testing'
import { UploadRepository } from '../repositories/upload.repository'
import { DocumentUploadService } from '../services/document-upload.service'

describe('DocumentUploadService', () => {
  let service: DocumentUploadService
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
        DocumentUploadService,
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

    service = module.get<DocumentUploadService>(DocumentUploadService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('getValidationConfig', () => {
    it('should return correct validation config for documents', () => {
      const config = service.getValidationConfig()

      expect(config.category).toBe(FileCategory.DOCUMENT)
      expect(config.allowedTypes).toContain(SupportedFileType.PDF)
      expect(config.allowedTypes).toContain(SupportedFileType.DOCX)
      expect(config.allowedTypes).toContain(SupportedFileType.DOC)
      expect(config.maxSizeBytes).toBe(75 * 1024 * 1024) // 75MB
      expect(config.storageLocation).toBe(StorageLocation.DOCUMENTS)
    })
  })

  describe('validateFile', () => {
    it('should validate a PDF document successfully', async () => {
      const filePath = 'test.pdf'
      const mockBuffer = Buffer.from('%PDF-1.4') // PDF magic bytes

      mockStorageService.readFileToBuffer.mockResolvedValue(mockBuffer)

      const result = await service.validateFile(filePath)

      expect(result.isValid).toBe(true)
      expect(result.fileType).toBe(SupportedFileType.PDF)
      expect(result.category).toBe(FileCategory.DOCUMENT)
    })
  })
})

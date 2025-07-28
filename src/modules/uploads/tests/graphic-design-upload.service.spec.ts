import { FileCategory, StorageLocation, SupportedFileType } from '@common/enums'
import { StorageService } from '@common/services'
import { Test, TestingModule } from '@nestjs/testing'
import { UploadRepository } from '../repositories/upload.repository'
import { GraphicDesignUploadService } from '../services/graphic-design-upload.service'

describe('GraphicDesignUploadService', () => {
  let service: GraphicDesignUploadService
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
        GraphicDesignUploadService,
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

    service = module.get<GraphicDesignUploadService>(GraphicDesignUploadService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('getValidationConfig', () => {
    it('should return correct validation config for design assets', () => {
      const config = service.getValidationConfig()

      expect(config.category).toBe(FileCategory.DESIGN_ASSET)
      expect(config.allowedTypes).toContain(SupportedFileType.OBJ)
      expect(config.allowedTypes).toContain(SupportedFileType.BLEND)
      expect(config.allowedTypes).toContain(SupportedFileType.FBX)
      expect(config.maxSizeBytes).toBe(150 * 1024 * 1024) // 150MB
      expect(config.storageLocation).toBe(StorageLocation.DESIGN_ASSETS)
    })
  })

  describe('validateFile', () => {
    it('should validate an OBJ file successfully', async () => {
      const filePath = 'test.obj'
      const mockBuffer = Buffer.from('# OBJ file\nv 0.0 0.0 0.0') // OBJ file content

      mockStorageService.readFileToBuffer.mockResolvedValue(mockBuffer)

      const result = await service.validateFile(filePath)

      expect(result.isValid).toBe(true)
      expect(result.fileType).toBe(SupportedFileType.OBJ)
      expect(result.category).toBe(FileCategory.DESIGN_ASSET)
    })
  })
})

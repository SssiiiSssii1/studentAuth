import { ConflictException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { CreateTagDto, UpdateTagDto } from '../dtos'
import { TagRepository } from '../repositories/tag.repository'
import { TagService } from '../services/tag.service'

describe('TagService', () => {
  let service: TagService
  let mockRepository: any

  const mockTagId = uuidv7()
  const mockTagId2 = uuidv7()

  beforeEach(async () => {
    mockRepository = {
      findOneBy: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
      find: jest.fn(),
      findBy: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TagService,
        {
          provide: TagRepository,
          useValue: mockRepository,
        },
      ],
    }).compile()

    service = module.get<TagService>(TagService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('createTag', () => {
    it('should create a tag successfully', async () => {
      const createDto: CreateTagDto = { name: 'Animation' }
      const expectedTag = {
        id: mockTagId,
        name: 'animation',
        created_at: new Date(),
        updated_at: new Date(),
      }

      mockRepository.findOneBy.mockResolvedValue(null)
      mockRepository.create.mockReturnValue(expectedTag)
      mockRepository.save.mockResolvedValue(expectedTag)

      const result = await service.createTag(createDto)

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ name: 'animation' })
      expect(mockRepository.create).toHaveBeenCalledWith({ name: 'animation' })
      expect(result).toEqual(expectedTag)
      expect(result.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      )
    })

    it('should throw ConflictException if tag already exists', async () => {
      const createDto: CreateTagDto = { name: 'Animation' }
      const existingTag = {
        id: mockTagId,
        name: 'animation',
        created_at: new Date(),
        updated_at: new Date(),
      }

      mockRepository.findOneBy.mockResolvedValue(existingTag)

      await expect(service.createTag(createDto)).rejects.toThrow(
        new ConflictException("Tag with name 'animation' already exists"),
      )
    })

    it('should normalize tag name to lowercase', async () => {
      const createDto: CreateTagDto = { name: 'ANIMATION' }
      const expectedTag = {
        id: mockTagId,
        name: 'animation',
        created_at: new Date(),
        updated_at: new Date(),
      }

      mockRepository.findOneBy.mockResolvedValue(null)
      mockRepository.create.mockReturnValue(expectedTag)
      mockRepository.save.mockResolvedValue(expectedTag)

      await service.createTag(createDto)

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ name: 'animation' })
      expect(mockRepository.create).toHaveBeenCalledWith({ name: 'animation' })
    })
  })

  describe('findTagsByName', () => {
    it('should find tags by name pattern', async () => {
      const mockTags = [
        {
          id: mockTagId,
          name: 'animation',
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: mockTagId2,
          name: 'animated',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]
      mockRepository.find.mockResolvedValue(mockTags)

      const result = await service.findTagsByName('anim')

      expect(mockRepository.find).toHaveBeenCalled()
      expect(result).toEqual(mockTags)
      expect(result).toHaveLength(2)
    })
  })

  describe('findTagsByIds', () => {
    it('should find tags by array of UUID v7 IDs', async () => {
      const ids = [mockTagId, mockTagId2]
      const mockTags = [
        {
          id: mockTagId,
          name: 'animation',
          created_at: new Date(),
          updated_at: new Date(),
        },
      ]
      mockRepository.findBy.mockResolvedValue(mockTags)

      const result = await service.findTagsByIds(ids)

      expect(mockRepository.findBy).toHaveBeenCalled()
      expect(result).toEqual(mockTags)
      ids.forEach(id => {
        expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
      })
    })

    it('should return empty array if no IDs provided', async () => {
      const result = await service.findTagsByIds([])

      expect(result).toEqual([])
      expect(mockRepository.findBy).not.toHaveBeenCalled()
    })
  })

  describe('updateTag', () => {
    it('should update a tag successfully', async () => {
      const updateDto: UpdateTagDto = { name: 'Updated Animation' }
      const existingTag = {
        id: mockTagId,
        name: 'animation',
        created_at: new Date(),
        updated_at: new Date(),
      }
      const updatedTag = {
        ...existingTag,
        name: 'updated animation',
        updated_at: new Date(),
      }

      mockRepository.findOneBy.mockResolvedValueOnce(existingTag).mockResolvedValueOnce(null)
      mockRepository.save.mockResolvedValue(updatedTag)

      const result = await service.updateTag(mockTagId, updateDto)

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ id: mockTagId })
      expect(mockRepository.save).toHaveBeenCalled()
      expect(result).toEqual(updatedTag)
      expect(result.id).toBe(mockTagId)
    })
  })
})

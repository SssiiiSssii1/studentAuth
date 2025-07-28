import { ScheduledProgramStatus } from '@common/enums'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramPricingService } from '../services/scheduled-program-pricing.service'

describe('ScheduledProgramPricingService', () => {
  let service: ScheduledProgramPricingService

  const mockScheduledProgram: ScheduledProgramEntity = {
    id: uuidv7(),
    start_date: new Date('2024-01-15T09:00:00Z'),
    end_date: new Date('2024-03-15T18:00:00Z'),
    discount: 15.5,
    status: ScheduledProgramStatus.DRAFT,
    program_id: uuidv7(),
    program: {
      id: uuidv7(),
      price: 299.99,
    } as any,
    instructors: [],
    scheduled_sessions: [],
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ScheduledProgramPricingService],
    }).compile()

    service = module.get<ScheduledProgramPricingService>(ScheduledProgramPricingService)
  })

  describe('addPricingInformation', () => {
    it('should add pricing information to scheduled program with discount', () => {
      const programWithDiscount = JSON.parse(JSON.stringify(mockScheduledProgram)) // Deep copy to avoid contamination
      const result = service.addPricingInformation(programWithDiscount)

      expect((result as any).original_price).toBe(299.99)
      expect((result as any).discounted_price).toBe(253.49)
      expect((result as any).discount_amount).toBe(46.5)
      expect((result as any).has_discount).toBe(true)
    })

    it('should add pricing information without discount when discount is 0', () => {
      const programWithoutDiscount = {
        ...JSON.parse(JSON.stringify(mockScheduledProgram)), // Deep copy to avoid contamination
        discount: 0,
        ensureId: jest.fn()
      }

      const result = service.addPricingInformation(programWithoutDiscount as any)

      expect((result as any).original_price).toBe(299.99)
      expect((result as any).discounted_price).toBe(299.99)
      expect((result as any).discount_amount).toBe(0)
      expect((result as any).has_discount).toBe(false)
    })

    it('should handle program without price', () => {
      const programWithoutPrice = {
        ...JSON.parse(JSON.stringify(mockScheduledProgram)), // Deep copy to avoid contamination
        program: null,
        ensureId: jest.fn()
      }

      const result = service.addPricingInformation(programWithoutPrice as any)

      expect((result as any).original_price).toBeUndefined()
      expect((result as any).discounted_price).toBeUndefined()
      // Note: discount_amount and has_discount are not set when program is null
    })
  })

  describe('calculateDiscountedPrice', () => {
    it('should calculate discounted price correctly', () => {
      const result = service.calculateDiscountedPrice(100, 20)

      expect(result).toBe(80)
    })

    it('should return original price when discount is 0', () => {
      const result = service.calculateDiscountedPrice(100, 0)

      expect(result).toBe(100)
    })

    it('should return original price when discount is negative', () => {
      const result = service.calculateDiscountedPrice(100, -10)

      expect(result).toBe(100)
    })

    it('should return original price when discount exceeds 100%', () => {
      const result = service.calculateDiscountedPrice(100, 120)

      expect(result).toBe(100)
    })
  })

  describe('calculatePricingDetails', () => {
    it('should calculate pricing details with discount', () => {
      const result = service.calculatePricingDetails(299.99, 15.5)

      expect(result).toEqual({
        originalPrice: 299.99,
        discountedPrice: 253.49,
        discountAmount: 46.5,
        hasDiscount: true,
      })
    })

    it('should calculate pricing details without discount', () => {
      const result = service.calculatePricingDetails(299.99, 0)

      expect(result).toEqual({
        originalPrice: 299.99,
        discountedPrice: 299.99,
        discountAmount: 0,
        hasDiscount: false,
      })
    })

    it('should handle zero price', () => {
      const result = service.calculatePricingDetails(0, 15.5)

      expect(result).toEqual({
        originalPrice: 0,
        discountedPrice: 0,
        discountAmount: 0,
        hasDiscount: true,
      })
    })

    it('should handle invalid inputs', () => {
      const result = service.calculatePricingDetails(NaN, undefined as any)

      expect(result).toEqual({
        originalPrice: 0,
        discountedPrice: 0,
        discountAmount: 0,
        hasDiscount: false,
      })
    })
  })
})

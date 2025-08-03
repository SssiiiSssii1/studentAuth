import { ScheduledProgramStatus } from '@common/enums'
import { Test, TestingModule } from '@nestjs/testing'
import { v7 as uuidv7 } from 'uuid'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramPricingService } from '../services/scheduled-program-pricing.service'
import { ScheduledProgramTransformationService } from '../services/scheduled-program-transformation.service'

describe('ScheduledProgramTransformationService', () => {
  let service: ScheduledProgramTransformationService
  let mockPricingService: any

  const mockScheduledProgramId = uuidv7()
  const mockProgramId = uuidv7()

  const mockScheduledProgram: ScheduledProgramEntity = {
    id: mockScheduledProgramId,
    start_date: new Date('2024-01-15T09:00:00Z'),
    end_date: new Date('2024-03-15T18:00:00Z'),
    discount: 15.5,
    status: ScheduledProgramStatus.ACTIVE,
    program_id: mockProgramId,
    program: {
      id: mockProgramId,
      title: 'Advanced 3D Animation Course',
      price: 299.99,
    } as any,
    instructors: [
      {
        id: uuidv7(),
        name: 'John Doe',
      },
    ] as any,
    scheduled_sessions: [
      {
        id: uuidv7(),
        scheduled_date: new Date('2024-01-20T10:00:00Z'),
        start_time: '10:00:00',
        end_time: '12:00:00',
        status: 'SCHEDULED',
        is_selected: true,
        session: {
          id: uuidv7(),
          title: 'Introduction to 3D Modeling',
          session_number: 1,
        },
      },
    ] as any,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  beforeEach(async () => {
    mockPricingService = {
      calculatePricingDetails: jest.fn().mockReturnValue({
        originalPrice: 299.99,
        discountedPrice: 253.49,
        discountAmount: 46.5,
        hasDiscount: true,
      }),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScheduledProgramTransformationService,
        {
          provide: ScheduledProgramPricingService,
          useValue: mockPricingService,
        },
      ],
    }).compile()

    service = module.get<ScheduledProgramTransformationService>(
      ScheduledProgramTransformationService,
    )
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('transformToDetailDto', () => {
    it('should transform scheduled program to detail DTO successfully', () => {
      const result = service.transformToDetailDto(mockScheduledProgram)

      expect(result).toBeDefined()
      expect(result.id).toBe(mockScheduledProgramId)
      expect(result.start_date).toEqual(mockScheduledProgram.start_date)
      expect(result.end_date).toEqual(mockScheduledProgram.end_date)
      expect(result.discount).toBe(15.5)
      expect(result.status).toBe(ScheduledProgramStatus.ACTIVE)
      expect(result.program_id).toBe(mockProgramId)
      expect(result.program_title).toBe('Advanced 3D Animation Course')
      expect(result.program_price).toBe('299.99')
      expect(result.instructors).toHaveLength(1)
      expect(result.instructors[0].name).toBe('John Doe')
      expect(result.scheduled_sessions).toHaveLength(1)
      expect(result.original_price).toBe(299.99)
      expect(result.discounted_price).toBe(253.49)
      expect(result.has_discount).toBe(true)
    })

    it('should handle scheduled program with empty relations', () => {
      const programWithEmptyRelations = {
        ...mockScheduledProgram,
        instructors: [],
        scheduled_sessions: [],
        ensureId: jest.fn(),
      }

      const result = service.transformToDetailDto(programWithEmptyRelations)

      expect(result.instructors).toHaveLength(0)
      expect(result.scheduled_sessions).toHaveLength(0)
    })

    it('should call pricing service with correct parameters', () => {
      service.transformToDetailDto(mockScheduledProgram)

      expect(mockPricingService.calculatePricingDetails).toHaveBeenCalledWith(299.99, 15.5)
    })
  })

  describe('transformToSummaryDto', () => {
    it('should transform scheduled program to summary DTO successfully', () => {
      const result = service.transformToSummaryDto(mockScheduledProgram)

      expect(result).toBeDefined()
      expect(result.id).toBe(mockScheduledProgramId)
      expect(result.start_date).toEqual(mockScheduledProgram.start_date)
      expect(result.end_date).toEqual(mockScheduledProgram.end_date)
      expect(result.discount).toBe(15.5)
      expect(result.status).toBe(ScheduledProgramStatus.ACTIVE)
      expect(result.program).toBeDefined()
      expect(result.program.id).toBe(mockProgramId)
      expect(result.program.title).toBe('Advanced 3D Animation Course')
      expect(result.instructors).toHaveLength(1)
      expect(result.instructors[0].name).toBe('John Doe')
      expect(result.original_price).toBe(299.99)
      expect(result.discounted_price).toBe(253.49)
      expect(result.discount_amount).toBe(46.5)
      expect(result.has_discount).toBe(true)
      expect(result.total_sessions).toBe(1)
      expect(result.scheduled_sessions_count).toBe(1)
      expect(result.not_scheduled_sessions_count).toBe(0)
      expect(result.created_at).toEqual(mockScheduledProgram.created_at)
      expect(result.updated_at).toEqual(mockScheduledProgram.updated_at)
    })

    it('should handle program without instructors', () => {
      const programWithoutInstructors = {
        ...mockScheduledProgram,
        instructors: [],
        ensureId: jest.fn(),
      }

      const result = service.transformToSummaryDto(programWithoutInstructors)

      expect(result.instructors).toHaveLength(0)
    })

    it('should handle program with null instructors', () => {
      const programWithNullInstructors = {
        ...mockScheduledProgram,
        instructors: null,
        ensureId: jest.fn(),
      } as any

      const result = service.transformToSummaryDto(programWithNullInstructors)

      expect(result.instructors).toHaveLength(0)
    })

    it('should call pricing service with correct parameters for summary DTO', () => {
      service.transformToSummaryDto(mockScheduledProgram)

      expect(mockPricingService.calculatePricingDetails).toHaveBeenCalledWith(299.99, 15.5)
    })
  })
})

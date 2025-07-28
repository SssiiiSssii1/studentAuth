import { ScheduledSessionStatus } from '@common/enums'
import { ScheduledSessionEntity } from '@modules/scheduled-sessions/entities/scheduled-session.entity'
import { ScheduledSessionRepository } from '@modules/scheduled-sessions/repositories/scheduled-session.repository'
import { SessionRepository } from '@modules/sessions/repositories/session.repository'
import { Test, TestingModule } from '@nestjs/testing'
import { In } from 'typeorm'
import { v7 as uuidv7 } from 'uuid'
import { ScheduledSessionManagementService } from '../services/scheduled-session-management.service'

describe('ScheduledSessionManagementService', () => {
  let service: ScheduledSessionManagementService
  let mockScheduledSessionRepository: any
  let mockSessionRepository: any

  const mockScheduledProgramId = uuidv7()
  const mockProgramId = uuidv7()
  const mockSessionId = uuidv7()

  const mockScheduledSession: ScheduledSessionEntity = {
    id: uuidv7(),
    scheduled_date: new Date('2024-01-20T10:00:00Z'),
    start_time: '10:00:00',
    end_time: '12:00:00',
    status: ScheduledSessionStatus.SCHEDULED,
    is_selected: true,
    scheduled_program_id: mockScheduledProgramId,
    session_id: mockSessionId,
    scheduled_program: null as any,
    session: null as any,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: undefined,
    ensureId: jest.fn(),
  }

  const mockSession = {
    id: mockSessionId,
    title: 'Test Session',
    session_number: 1,
    program: { id: mockProgramId },
  }

  const mockScheduledProgram = {
    id: mockScheduledProgramId,
    start_date: new Date(),
    end_date: new Date(),
    program: { id: mockProgramId },
  }

  beforeEach(async () => {
    mockScheduledSessionRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOneBy: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      manager: {
        findOne: jest.fn().mockResolvedValue(mockScheduledProgram),
        save: jest.fn(),
        transaction: jest.fn(),
      },
    }

    mockSessionRepository = {
      find: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScheduledSessionManagementService,
        {
          provide: ScheduledSessionRepository,
          useValue: mockScheduledSessionRepository,
        },
        {
          provide: SessionRepository,
          useValue: mockSessionRepository,
        },
      ],
    }).compile()

    service = module.get<ScheduledSessionManagementService>(ScheduledSessionManagementService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('createScheduledSessions', () => {
    it('should create scheduled sessions successfully with selected sessions', async () => {
      const selectedSessionIds = [mockSessionId]

      mockScheduledSessionRepository.manager.findOne.mockResolvedValue({
        id: mockScheduledProgramId,
      })
      mockSessionRepository.find.mockResolvedValue([mockSession])
      mockScheduledSessionRepository.create.mockReturnValue(mockScheduledSession)
      mockScheduledSessionRepository.save.mockResolvedValue(mockScheduledSession)

      await service.createScheduledSessions(
        mockScheduledProgramId,
        mockProgramId,
        selectedSessionIds,
      )

      expect(mockScheduledSessionRepository.manager.findOne).toHaveBeenCalled()
      expect(mockSessionRepository.find).toHaveBeenCalledWith({
        where: {
          id: In(selectedSessionIds),
          program: { id: mockProgramId },
        },
        order: { session_number: 'ASC' },
      })
      expect(mockScheduledSessionRepository.create).toHaveBeenCalled()
      expect(mockScheduledSessionRepository.save).toHaveBeenCalled()
    })

    it('should create scheduled sessions with all program sessions when no selection provided', async () => {
      mockScheduledSessionRepository.manager.findOne.mockResolvedValue({
        id: mockScheduledProgramId,
      })
      mockSessionRepository.find.mockResolvedValue([mockSession])
      mockScheduledSessionRepository.create.mockReturnValue(mockScheduledSession)
      mockScheduledSessionRepository.save.mockResolvedValue(mockScheduledSession)

      await service.createScheduledSessions(mockScheduledProgramId, mockProgramId)

      expect(mockSessionRepository.find).toHaveBeenCalledWith({
        where: { program: { id: mockProgramId } },
        order: { session_number: 'ASC' },
      })
    })

    it('should throw NotFoundException when scheduled program not found', async () => {
      mockScheduledSessionRepository.manager.findOne.mockResolvedValue(null)

      await expect(
        service.createScheduledSessions(mockScheduledProgramId, mockProgramId),
      ).rejects.toThrow('Scheduled program with ID')
    })
  })

  describe('updateScheduledSessions', () => {
    it('should update scheduled sessions successfully', async () => {
      mockScheduledSessionRepository.delete.mockResolvedValue({ affected: 1 })
      mockSessionRepository.find.mockResolvedValue([mockSession]) // Add missing mock

      await service.updateScheduledSessions(mockScheduledProgramId, mockProgramId, [mockSessionId])

      expect(mockScheduledSessionRepository.delete).toHaveBeenCalledWith({
        scheduled_program_id: mockScheduledProgramId,
      })
    })

    it('should update multiple scheduled sessions', async () => {
      mockScheduledSessionRepository.delete.mockResolvedValue({ affected: 2 })
      mockSessionRepository.find.mockResolvedValue([mockSession, mockSession]) // Add missing mock

      await service.updateScheduledSessions(mockScheduledProgramId, mockProgramId, [
        mockSessionId,
        uuidv7(),
      ])

      expect(mockScheduledSessionRepository.delete).toHaveBeenCalledWith({
        scheduled_program_id: mockScheduledProgramId,
      })
    })
  })
})

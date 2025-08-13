import { ManagementService } from '@modules/management/services/management.service'
import { ScheduledProgramService } from '@modules/scheduled-programs/services/scheduled-program.service'
import { NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { AssignmentSubmissionService } from '@src/modules/assignment-submissions/services/assignment-submission.service'
import { GradesService } from '@src/modules/grades/services/grades.service'
import { v7 as uuidv7 } from 'uuid'
import { CreateAssignmentDto } from '../dtos/create-assignment.dto'
import { UpdateAssDto } from '../dtos/update-assignment.dto'
import { AssignmentEntity } from '../entities/assignment.entity'
import { AssignmentRepository } from '../repositories/assignment.repository'
import { AssignmentService } from '../services/assignment.service'

describe('AssignmentService', () => {
    let service: AssignmentService
    let mockRepository: any
    let mockScheduledProgramService: any
    let mockManagementService: any
    let mockAssignmentSubmissionService: any
    let mockGradesService: any

    const mockAssignmentId = uuidv7()
    const mockInstructorId = uuidv7()
    const mockScheduledProgramId = uuidv7()

    const mockAssignmentEntity: AssignmentEntity = {
        id: mockAssignmentId,
        title: 'final project assignment',
        requirements: 'Must include user authentication, database integration, and responsive design',
        endDate: new Date('2024-01-15T23:59:59.000Z'),
        startDate: new Date('2024-01-01T00:00:00.000Z'),
        scheduledProgramId: mockScheduledProgramId,
        createdById: mockInstructorId,
        created_at: new Date(),
        updated_at: new Date(),
        scheduledProgram: {} as any,
        createdBy: {} as any,
        grades: [],
        submissions: [],
        ensureId: jest.fn(),
    }

    beforeEach(async () => {
        mockRepository = {
            find: jest.fn(),
            findOne: jest.fn(),
            findOneBy: jest.fn(),
            delete: jest.fn(),
            save: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            existsBy: jest.fn(),
            updateBy: jest.fn(),
        }

        mockScheduledProgramService = {
            findOneBy: jest.fn(),
        }

        mockManagementService = {
            findOneBy: jest.fn(),
        }

        mockAssignmentSubmissionService = {
            findSubmissionsByAssignment: jest.fn(),
        }

        mockGradesService = {
            findOneWithRelations: jest.fn(),
        }

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssignmentService,
                { provide: AssignmentRepository, useValue: mockRepository },
                { provide: ScheduledProgramService, useValue: mockScheduledProgramService },
                { provide: ManagementService, useValue: mockManagementService },
                { provide: AssignmentSubmissionService, useValue: mockAssignmentSubmissionService },
                { provide: GradesService, useValue: mockGradesService },
            ],
        }).compile()

        service = module.get<AssignmentService>(AssignmentService)
    })

    afterEach(() => {
        jest.clearAllMocks()
    })

    describe('addAssignment', () => {
        it('should create an assignment successfully', async () => {
            const createDto: CreateAssignmentDto = {
                title: 'Final Project Assignment',
                requirements:
                    'Must include user authentication, database integration, and responsive design',
                scheduledProgramId: mockScheduledProgramId,
                endDate: new Date('2024-01-15T23:59:59.000Z'),
                startDate: new Date('2024-01-01T00:00:00.000Z'),
                createdById: mockInstructorId,
            } as any

            mockScheduledProgramService.findOneBy.mockResolvedValue({
                id: mockScheduledProgramId,
                start_date: new Date('2024-01-01T00:00:00.000Z'),
                end_date: new Date('2024-02-01T00:00:00.000Z'),
            })
            mockManagementService.findOneBy.mockResolvedValue({ id: mockInstructorId })
            mockRepository.existsBy.mockResolvedValue(false)
            mockRepository.create.mockReturnValue(mockAssignmentEntity)
            mockRepository.save.mockResolvedValue(mockAssignmentEntity)

            const result = await service.addAssignment(createDto)

            expect(mockScheduledProgramService.findOneBy).toHaveBeenCalledWith({
                id: mockScheduledProgramId,
            })
            expect(mockManagementService.findOneBy).toHaveBeenCalledWith({ id: mockInstructorId })
            expect(mockRepository.create).toHaveBeenCalled()
            expect(mockRepository.save).toHaveBeenCalled()
            expect(result).toEqual(mockAssignmentEntity)
        })
    })

    describe('editAssignment', () => {
        it('should update an assignment successfully', async () => {
            const updateDto: UpdateAssDto = {
                title: 'Updated Final Project Assignment',
                requirements: 'Updated requirements for the assignment',
                endDate: new Date('2024-01-20T23:59:59.000Z'),
                startDate: new Date('2024-01-05T00:00:00.000Z'),
            }

            const updatedAssignment = {
                ...mockAssignmentEntity,
                title: 'updated final project assignment',
                requirements: 'Updated requirements for the assignment',
                endDate: new Date('2024-01-20T23:59:59.000Z'),
                startDate: new Date('2024-01-05T00:00:00.000Z'),
            }

            mockRepository.findOneBy.mockResolvedValue(mockAssignmentEntity)
            mockRepository.existsBy.mockResolvedValue(false)
            mockScheduledProgramService.findOneBy.mockResolvedValue({
                id: mockScheduledProgramId,
                start_date: new Date('2024-01-01T00:00:00.000Z'),
                end_date: new Date('2024-02-01T00:00:00.000Z'),
            })
            mockRepository.updateBy.mockResolvedValue({
                updatedEntity: updatedAssignment,
                updateResult: { affected: 1 },
            })

            const result = await service.editAssignment(mockAssignmentId, updateDto)

            expect(mockRepository.updateBy).toHaveBeenCalled()
            expect(result).toEqual(updatedAssignment)
        })

        it('should throw NotFoundException when assignment not found for update', async () => {
            const updateDto: UpdateAssDto = { title: 'Updated Assignment' }

            mockRepository.findOneBy.mockResolvedValue(null)

            await expect(service.editAssignment(mockAssignmentId, updateDto)).rejects.toBeInstanceOf(
                NotFoundException,
            )
        })
    })

    describe('deleteAssignment', () => {
        it('should delete an assignment successfully', async () => {
            mockRepository.delete.mockResolvedValue({ affected: 1 })

            await service.deleteAssignment(mockAssignmentId)

            expect(mockRepository.delete).toHaveBeenCalledWith({ id: mockAssignmentId })
        })

        it('should throw NotFoundException when assignment not found for deletion', async () => {
            mockRepository.delete.mockResolvedValue({ affected: 0 })

            await expect(service.deleteAssignment(mockAssignmentId)).rejects.toBeInstanceOf(
                NotFoundException,
            )
        })
    })

    describe('findMany', () => {
        it('should return all assignments with relations', async () => {
            const mockAssignments = [mockAssignmentEntity]
            mockRepository.find.mockResolvedValue(mockAssignments)

            const result = await service.findMany({}, ['scheduledProgram', 'createdBy'])

            expect(mockRepository.find).toHaveBeenCalledWith({
                where: {},
                relations: ['scheduledProgram', 'createdBy'],
            })
            expect(result).toEqual(mockAssignments)
        })
    })

    describe('findAssignmentById', () => {
        it('should find assignment by id', async () => {
            mockRepository.findOne.mockResolvedValue(mockAssignmentEntity)

            const result = await service.findAssignmentById(mockAssignmentId)

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { id: mockAssignmentId },
                relations: ['scheduledProgram', 'createdBy'],
            })
            expect(result).toEqual(mockAssignmentEntity)
        })

        it('should throw NotFoundException when assignment not found', async () => {
            mockRepository.findOne.mockResolvedValue(null)

            await expect(service.findAssignmentById(mockAssignmentId)).rejects.toBeInstanceOf(
                NotFoundException,
            )
        })
    })
    // Tests for findAssignmentsByScheduledProgram removed as the service no longer exposes it directly
})

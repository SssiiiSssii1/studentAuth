import { NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { AssignmentSubmissionService } from '@src/modules/assignment-submissions/services/assignment-submission.service'
import { AssignmentService } from '@src/modules/assignments/services/assignment.service'
import { v7 as uuidv7 } from 'uuid'
import { GradesDto } from '../dtos/grades.dto'
import { UpdateGradeDto } from '../dtos/updateGrade.dto'
import { GradesEntity } from '../entities/grades.entity'
import { GradesRepository } from '../repositories/grades.repository'
import { GradesService } from '../services/grades.service'

describe('GradesService', () => {
    let service: GradesService
    let mockRepository: any

    const mockGradeId = uuidv7()
    const mockStudentId = uuidv7()
    const mockAssignmentId = uuidv7()
    const mockInstructorId = uuidv7()

    const mockGradeEntity: GradesEntity = {
        id: mockGradeId,
        gradePercentage: 85,
        feedback: 'Excellent work!',
        status: 'graded',
        assignmentId: mockAssignmentId,
        studentId: mockStudentId,
        gradedById: mockInstructorId,
        gradeAt: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
        assignment: {} as any,
        student: {} as any,
        gradedBy: {} as any,
        ensureId: jest.fn(),
    }

    beforeEach(async () => {
        mockRepository = {
            findOne: jest.fn(),
            updateBy: jest.fn(),
            findOneBy: jest.fn(),
            find: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
            create: jest.fn(),
            target: GradesEntity,
            existsBy: jest.fn(),
        }

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GradesService,
                { provide: GradesRepository, useValue: mockRepository },
                {
                    provide: AssignmentSubmissionService,
                    useValue: {
                        findSubmissionByAssignmentAndStudent: jest.fn().mockResolvedValue({ id: uuidv7() }),
                    },
                },
                {
                    provide: AssignmentService,
                    useValue: { findAssignmentById: jest.fn().mockResolvedValue({ id: uuidv7() }) },
                },
            ],
        }).compile()

        service = module.get<GradesService>(GradesService)
    })

    afterEach(() => {
        jest.clearAllMocks()
    })

    describe('createGrade', () => {
        it('should create a grade successfully', async () => {
            const createDto: GradesDto = {
                gradePercentage: 85,
                feedback: 'Excellent work!',
                gradedById: mockInstructorId,
                assignmentId: mockAssignmentId,
                studentId: mockStudentId,
            }

            mockRepository.existsBy.mockResolvedValue(false)
            mockRepository.create.mockReturnValue(mockGradeEntity)
            mockRepository.save.mockResolvedValue(mockGradeEntity)

            const result = await service.createGrade(createDto)

            expect(mockRepository.create).toHaveBeenCalled()
            expect(mockRepository.save).toHaveBeenCalled()
            expect(result).toEqual(mockGradeEntity)
        })
    })

    describe('updateGrade', () => {
        it('should update a grade successfully when grade >= 50', async () => {
            const updateDto: UpdateGradeDto = {
                gradePercentage: 85,
                feedback: 'Revised feedback',
                gradedById: mockInstructorId,
            }

            const existingGrade = { ...mockGradeEntity }
            const updatedGrade = {
                ...mockGradeEntity,
                gradePercentage: 85,
                feedback: 'Revised feedback',
                status: 'graded',
            }

            mockRepository.updateBy.mockResolvedValue({
                updateResult: { affected: 1 },
                updatedEntity: updatedGrade,
            })

            const result = await service.updateGrade(mockStudentId, mockAssignmentId, updateDto)
            expect(mockRepository.updateBy).toHaveBeenCalled()
            expect(result).toEqual(updatedGrade)
        })

        it('should update a grade with fail status when grade < 50', async () => {
            const updateDto: UpdateGradeDto = {
                gradePercentage: 30,
                feedback: 'Needs improvement',
                gradedById: mockInstructorId,
            }

            const existingGrade = { ...mockGradeEntity }
            const updatedGrade = {
                ...mockGradeEntity,
                gradePercentage: 30,
                feedback: 'Needs improvement',
                status: 'fail',
            }

            mockRepository.updateBy.mockResolvedValue({
                updateResult: { affected: 1 },
                updatedEntity: updatedGrade,
            })

            const result = await service.updateGrade(mockStudentId, mockAssignmentId, updateDto)
            expect(mockRepository.updateBy).toHaveBeenCalled()
            expect(result).toEqual(updatedGrade)
        })

        it('should throw NotFoundException when grade not found', async () => {
            const updateDto: UpdateGradeDto = {
                gradePercentage: 85,
                feedback: 'Revised feedback',
                gradedById: mockInstructorId,
            }

            mockRepository.updateBy.mockResolvedValue({
                updateResult: { affected: 0 },
                updatedEntity: null,
            })
            await expect(service.updateGrade(mockStudentId, mockAssignmentId, updateDto)).rejects.toThrow(
                NotFoundException,
            )
            expect(mockRepository.updateBy).toHaveBeenCalled()
        })
    })

    describe('updateFeedback', () => {
        it('should update feedback successfully', async () => {
            const newFeedback = 'Updated feedback'
            const existingGrade = { ...mockGradeEntity }
            const updatedGrade = {
                ...mockGradeEntity,
                feedback: newFeedback,
            }

            mockRepository.updateBy.mockResolvedValue({
                updateResult: { affected: 1 },
                updatedEntity: updatedGrade,
            })

            const result = await service.updateFeedback(mockStudentId, mockAssignmentId, newFeedback)
            expect(mockRepository.updateBy).toHaveBeenCalled()
            expect(result).toEqual(updatedGrade)
        })

        it('should throw NotFoundException when grade not found for feedback update', async () => {
            const newFeedback = 'Updated feedback'

            mockRepository.updateBy.mockResolvedValue({
                updateResult: { affected: 0 },
                updatedEntity: null,
            })
            await expect(
                service.updateFeedback(mockStudentId, mockAssignmentId, newFeedback),
            ).rejects.toThrow(NotFoundException)
            expect(mockRepository.updateBy).toHaveBeenCalled()
        })
    })

    describe('getGrade', () => {
        it('should return grade percentage when grade exists', async () => {
            const gradeWithPercentage = {
                ...mockGradeEntity,
                gradePercentage: 85,
            }

            mockRepository.findOne.mockResolvedValue(gradeWithPercentage)

            const result = await service.getGrade(mockStudentId, mockAssignmentId)

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: {
                    student: { id: mockStudentId },
                    assignment: { id: mockAssignmentId },
                },
                relations: ['gradedBy', 'student', 'assignment'],
            })

            expect(result).toBe(85)
        })

        it('should return null when grade does not exist', async () => {
            mockRepository.findOne.mockResolvedValue(null)
            await expect(service.getGrade(mockStudentId, mockAssignmentId)).rejects.toThrow(
                NotFoundException,
            )
        })

        it('should return null when grade exists but has no percentage', async () => {
            const gradeWithoutPercentage = {
                ...mockGradeEntity,
                gradePercentage: null,
            }

            mockRepository.findOne.mockResolvedValue(gradeWithoutPercentage)

            const result = await service.getGrade(mockStudentId, mockAssignmentId)

            expect(result).toBeNull()
        })
    })

    describe('getFeedback', () => {
        it('should return feedback when grade exists', async () => {
            const gradeWithFeedback = {
                ...mockGradeEntity,
                feedback: 'Great job!',
            }

            mockRepository.findOne.mockResolvedValue(gradeWithFeedback)

            const result = await service.getFeedback(mockStudentId, mockAssignmentId)

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: mockAssignmentId },
                    student: { id: mockStudentId },
                },
                relations: ['assignment', 'student'],
            })

            expect(result).toBe('Great job!')
        })

        it('should return null when grade does not exist', async () => {
            mockRepository.findOne.mockResolvedValue(null)
            await expect(service.getFeedback(mockStudentId, mockAssignmentId)).rejects.toThrow(
                NotFoundException,
            )
        })

        it('should return null when grade exists but has no feedback', async () => {
            const gradeWithoutFeedback = {
                ...mockGradeEntity,
                feedback: null,
            }

            mockRepository.findOne.mockResolvedValue(gradeWithoutFeedback)
            const result = await service.getFeedback(mockStudentId, mockAssignmentId)
            expect(result).toBeNull()
        })
    })
})

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import { GradesService } from '../services/grades.service';
import { GradesRepo } from '../repositories/grades.repository';
import { GradesDTO } from '../dtos/grades.dto';
import { UpdateGradeDTO } from '../dtos/updateGrade.dto';
import { GradesEntity } from '../entities/grades.entity';

describe('GradesService', () => {
    let service: GradesService;
    let mockRepository: any;

    const mockGradeId = uuidv7();
    const mockStudentId = uuidv7();
    const mockAssignmentId = uuidv7();
    const mockInstructorId = uuidv7();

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
    };

    beforeEach(async () => {
        mockRepository = {
            createGrade: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            findOneBy: jest.fn(),
            find: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
            create: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GradesService,
                {
                    provide: GradesRepo,
                    useValue: mockRepository,
                },
            ],
        }).compile();

        service = module.get<GradesService>(GradesService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('createGrade', () => {
        it('should create a grade successfully', async () => {
            const createDto: GradesDTO = {
                gradePercentage: 85,
                feedback: 'Excellent work!',
                gradedById: mockInstructorId,
                assignmentId: mockAssignmentId,
                studentId: mockStudentId,
                status: 'graded',
                gradeAt: '2024-01-15T10:30:00.000Z',
            };

            mockRepository.createGrade.mockResolvedValue(mockGradeEntity);

            const result = await service.createGrade(createDto);

            expect(mockRepository.createGrade).toHaveBeenCalledWith(createDto);
            expect(result).toEqual(mockGradeEntity);
        });
    });

    describe('updateGrade', () => {
        it('should update a grade successfully when grade >= 50', async () => {
            const updateDto: UpdateGradeDTO = {
                gradePercentage: 85,
                feedback: 'Revised feedback',
                gradedById: mockInstructorId,
            };

            const existingGrade = { ...mockGradeEntity };
            const updatedGrade = {
                ...mockGradeEntity,
                gradePercentage: 85,
                feedback: 'Revised feedback',
                status: 'graded',
            };

            mockRepository.findOne
                .mockResolvedValueOnce(existingGrade) // First call to find grade
                .mockResolvedValueOnce(updatedGrade); // Second call to return updated grade

            mockRepository.update.mockResolvedValue({ affected: 1 });

            const result = await service.updateGrade(mockStudentId, mockAssignmentId, updateDto);

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: mockAssignmentId },
                    student: { id: mockStudentId },
                },
                relations: ['gradedBy'],
            });

            expect(mockRepository.update).toHaveBeenCalledWith(existingGrade.id, {
                gradePercentage: 85,
                feedback: 'Revised feedback',
                status: 'graded',
            });

            expect(result).toEqual(updatedGrade);
        });

        it('should update a grade with fail status when grade < 50', async () => {
            const updateDto: UpdateGradeDTO = {
                gradePercentage: 30,
                feedback: 'Needs improvement',
                gradedById: mockInstructorId,
            };

            const existingGrade = { ...mockGradeEntity };
            const updatedGrade = {
                ...mockGradeEntity,
                gradePercentage: 30,
                feedback: 'Needs improvement',
                status: 'fail',
            };

            mockRepository.findOne
                .mockResolvedValueOnce(existingGrade)
                .mockResolvedValueOnce(updatedGrade);

            mockRepository.update.mockResolvedValue({ affected: 1 });

            const result = await service.updateGrade(mockStudentId, mockAssignmentId, updateDto);

            expect(mockRepository.update).toHaveBeenCalledWith(existingGrade.id, {
                gradePercentage: 30,
                feedback: 'Needs improvement',
                status: 'fail',
            });

            expect(result).toEqual(updatedGrade);
        });

        it('should throw NotFoundException when grade not found', async () => {
            const updateDto: UpdateGradeDTO = {
                gradePercentage: 85,
                feedback: 'Revised feedback',
                gradedById: mockInstructorId,
            };

            mockRepository.findOne.mockResolvedValue(null);

            await expect(
                service.updateGrade(mockStudentId, mockAssignmentId, updateDto)
            ).rejects.toThrow(new NotFoundException({ message: 'Grade not found' }));

            expect(mockRepository.update).not.toHaveBeenCalled();
        });
    });

    describe('updateFeedback', () => {
        it('should update feedback successfully', async () => {
            const newFeedback = 'Updated feedback';
            const existingGrade = { ...mockGradeEntity };
            const updatedGrade = {
                ...mockGradeEntity,
                feedback: newFeedback,
            };

            mockRepository.findOne
                .mockResolvedValueOnce(existingGrade)
                .mockResolvedValueOnce(updatedGrade);

            mockRepository.update.mockResolvedValue({ affected: 1 });

            const result = await service.updateFeedback(mockStudentId, mockAssignmentId, newFeedback);

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: mockAssignmentId },
                    student: { id: mockStudentId },
                },
                relations: ['gradedBy'],
            });

            expect(mockRepository.update).toHaveBeenCalledWith(existingGrade.id, {
                feedback: newFeedback,
            });

            expect(result).toEqual(updatedGrade);
        });

        it('should throw NotFoundException when grade not found for feedback update', async () => {
            const newFeedback = 'Updated feedback';

            mockRepository.findOne.mockResolvedValue(null);

            await expect(
                service.updateFeedback(mockStudentId, mockAssignmentId, newFeedback)
            ).rejects.toThrow(new NotFoundException({ message: 'Grade not found' }));

            expect(mockRepository.update).not.toHaveBeenCalled();
        });
    });

    describe('getGrade', () => {
        it('should return grade percentage when grade exists', async () => {
            const gradeWithPercentage = {
                ...mockGradeEntity,
                gradePercentage: 85,
            };

            mockRepository.findOne.mockResolvedValue(gradeWithPercentage);

            const result = await service.getGrade(mockStudentId, mockAssignmentId);

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: {
                    student: { id: mockStudentId },
                    assignment: { id: mockAssignmentId },
                },
                relations: ['gradedBy', 'student', 'assignment'],
            });

            expect(result).toBe(85);
        });

        it('should return null when grade does not exist', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            const result = await service.getGrade(mockStudentId, mockAssignmentId);

            expect(result).toBeNull();
        });

        it('should return null when grade exists but has no percentage', async () => {
            const gradeWithoutPercentage = {
                ...mockGradeEntity,
                gradePercentage: null,
            };

            mockRepository.findOne.mockResolvedValue(gradeWithoutPercentage);

            const result = await service.getGrade(mockStudentId, mockAssignmentId);

            expect(result).toBeNull();
        });
    });

    describe('getFeedback', () => {
        it('should return feedback when grade exists', async () => {
            const gradeWithFeedback = {
                ...mockGradeEntity,
                feedback: 'Great job!',
            };

            mockRepository.findOne.mockResolvedValue(gradeWithFeedback);

            const result = await service.getFeedback(mockStudentId, mockAssignmentId);

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment: { id: mockAssignmentId },
                    student: { id: mockStudentId },
                },
                relations: ['assignment', 'student'],
            });

            expect(result).toBe('Great job!');
        });

        it('should return null when grade does not exist', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            const result = await service.getFeedback(mockStudentId, mockAssignmentId);

            expect(result).toBeNull();
        });

        it('should return null when grade exists but has no feedback', async () => {
            const gradeWithoutFeedback = {
                ...mockGradeEntity,
                feedback: null,
            };

            mockRepository.findOne.mockResolvedValue(gradeWithoutFeedback);

            const result = await service.getFeedback(mockStudentId, mockAssignmentId);

            expect(result).toBeNull();
        });
    });
});
import { Test, TestingModule } from '@nestjs/testing';
import { GradesService } from '../Services/grades.service';
import { GradesRepo } from '../Repos/grades.repo';
import { GradesDTO } from '../DTOs/grades.dto';
import { UpdateGradeDTO } from '../DTOs/updateGrade.dto';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('GradesService', () => {
    let service: GradesService;
    let repo: GradesRepo;

    const mockGrade = {
        id: 'grade-123',
        gradePercentage: 85.5,
        feedback: 'Excellent work! Well-structured code.',
        gradedById: 'instructor-123',
        assignmentId: 'assignment-123',
        studentId: 'student-123',
        status: 'completed',
        gradeAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockCreateGradeDto: GradesDTO = {
        gradePercentage: 85.5,
        feedback: 'Excellent work! Well-structured code.',
        gradedById: 'instructor-123',
        assignmentId: 'assignment-123',
        studentId: 'student-123',
    };

    const mockUpdateGradeDto: UpdateGradeDTO = {
        gradePercentage: 92.0,
        feedback: 'Outstanding work with improved implementation!',
    };

    const mockGradesRepo = {
        createGrade: jest.fn(),
        updateGrade: jest.fn(),
        updateFeedback: jest.fn(),
        getGrade: jest.fn(),
        getFeedback: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GradesService,
                {
                    provide: GradesRepo,
                    useValue: mockGradesRepo,
                },
            ],
        }).compile();

        service = module.get<GradesService>(GradesService);
        repo = module.get<GradesRepo>(GradesRepo);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('createGrade', () => {
        it('should create grade successfully', async () => {
            mockGradesRepo.createGrade.mockResolvedValue(mockGrade);

            const result = await service.createGrade(mockCreateGradeDto);

            expect(repo.createGrade).toHaveBeenCalledWith(mockCreateGradeDto);
            expect(result).toEqual(mockGrade);
        });

        it('should throw error when repository throws error', async () => {
            const error = new BadRequestException('Invalid grade data');
            mockGradesRepo.createGrade.mockRejectedValue(error);

            await expect(service.createGrade(mockCreateGradeDto)).rejects.toThrow(
                BadRequestException
            );
            expect(repo.createGrade).toHaveBeenCalledWith(mockCreateGradeDto);
        });

        it('should handle generic errors from repository', async () => {
            const error = new Error('Database connection failed');
            mockGradesRepo.createGrade.mockRejectedValue(error);

            await expect(service.createGrade(mockCreateGradeDto)).rejects.toThrow(Error);
            expect(repo.createGrade).toHaveBeenCalledWith(mockCreateGradeDto);
        });
    });

    describe('updateGrade', () => {
        const studentId = 'student-123';
        const assignmentId = 'assignment-123';

        it('should update grade successfully', async () => {
            const updatedGrade = { ...mockGrade, ...mockUpdateGradeDto };
            mockGradesRepo.updateGrade.mockResolvedValue(updatedGrade);

            const result = await service.updateGrade(studentId, assignmentId, mockUpdateGradeDto);

            expect(repo.updateGrade).toHaveBeenCalledWith(assignmentId, studentId, mockUpdateGradeDto);
            expect(result).toEqual(updatedGrade);
        });

        it('should return null when grade not found', async () => {
            mockGradesRepo.updateGrade.mockResolvedValue(null);

            const result = await service.updateGrade(studentId, assignmentId, mockUpdateGradeDto);

            expect(repo.updateGrade).toHaveBeenCalledWith(assignmentId, studentId, mockUpdateGradeDto);
            expect(result).toBeNull();
        });

        it('should handle NotFoundException from repository', async () => {
            mockGradesRepo.updateGrade.mockRejectedValue(
                new NotFoundException('Grade not found')
            );

            await expect(service.updateGrade(studentId, assignmentId, mockUpdateGradeDto)).rejects.toThrow(
                NotFoundException
            );
            expect(repo.updateGrade).toHaveBeenCalledWith(assignmentId, studentId, mockUpdateGradeDto);
        });

        it('should handle BadRequestException from repository', async () => {
            mockGradesRepo.updateGrade.mockRejectedValue(
                new BadRequestException('Invalid update data')
            );

            await expect(service.updateGrade(studentId, assignmentId, mockUpdateGradeDto)).rejects.toThrow(
                BadRequestException
            );
            expect(repo.updateGrade).toHaveBeenCalledWith(assignmentId, studentId, mockUpdateGradeDto);
        });

        it('should handle generic errors from repository', async () => {
            const error = new Error('Update failed');
            mockGradesRepo.updateGrade.mockRejectedValue(error);

            await expect(service.updateGrade(studentId, assignmentId, mockUpdateGradeDto)).rejects.toThrow(
                Error
            );
            expect(repo.updateGrade).toHaveBeenCalledWith(assignmentId, studentId, mockUpdateGradeDto);
        });
    });

    describe('updateFeedback', () => {
        const studentId = 'student-123';
        const assignmentId = 'assignment-123';
        const feedback = 'Updated feedback message';

        it('should update feedback successfully', async () => {
            const updatedGrade = { ...mockGrade, feedback };
            mockGradesRepo.updateFeedback.mockResolvedValue(updatedGrade);

            const result = await service.updateFeedback(studentId, assignmentId, feedback);

            expect(repo.updateFeedback).toHaveBeenCalledWith(assignmentId, studentId, feedback);
            expect(result).toEqual(updatedGrade);
        });

        it('should return null when grade not found', async () => {
            mockGradesRepo.updateFeedback.mockResolvedValue(null);

            const result = await service.updateFeedback(studentId, assignmentId, feedback);

            expect(repo.updateFeedback).toHaveBeenCalledWith(assignmentId, studentId, feedback);
            expect(result).toBeNull();
        });

        it('should handle NotFoundException from repository', async () => {
            mockGradesRepo.updateFeedback.mockRejectedValue(
                new NotFoundException('Grade not found')
            );

            await expect(service.updateFeedback(studentId, assignmentId, feedback)).rejects.toThrow(
                NotFoundException
            );
            expect(repo.updateFeedback).toHaveBeenCalledWith(assignmentId, studentId, feedback);
        });

        it('should handle generic errors from repository', async () => {
            const error = new Error('Update failed');
            mockGradesRepo.updateFeedback.mockRejectedValue(error);

            await expect(service.updateFeedback(studentId, assignmentId, feedback)).rejects.toThrow(
                Error
            );
            expect(repo.updateFeedback).toHaveBeenCalledWith(assignmentId, studentId, feedback);
        });
    });

    describe('getGrade', () => {
        const studentId = 'student-123';
        const assignmentId = 'assignment-123';

        it('should return grade percentage successfully', async () => {
            const mockGradeEntity = { ...mockGrade, gradePercentage: 85.5 };
            mockGradesRepo.getGrade.mockResolvedValue(mockGradeEntity);

            const result = await service.getGrade(studentId, assignmentId);

            expect(repo.getGrade).toHaveBeenCalledWith(studentId, assignmentId);
            expect(result).toBe(85.5);
        });

        it('should return undefined when grade not found', async () => {
            mockGradesRepo.getGrade.mockResolvedValue(null);

            const result = await service.getGrade(studentId, assignmentId);

            expect(repo.getGrade).toHaveBeenCalledWith(studentId, assignmentId);
            expect(result).toBeUndefined();
        });

        it('should return undefined when grade entity has no gradePercentage', async () => {
            const mockGradeEntity = { ...mockGrade, gradePercentage: null };
            mockGradesRepo.getGrade.mockResolvedValue(mockGradeEntity);

            const result = await service.getGrade(studentId, assignmentId);

            expect(repo.getGrade).toHaveBeenCalledWith(studentId, assignmentId);
            expect(result).toBeUndefined();
        });

        it('should handle generic errors from repository', async () => {
            const error = new Error('Database error');
            mockGradesRepo.getGrade.mockRejectedValue(error);

            await expect(service.getGrade(studentId, assignmentId)).rejects.toThrow(Error);
            expect(repo.getGrade).toHaveBeenCalledWith(studentId, assignmentId);
        });
    });

    describe('getFeedback', () => {
        const studentId = 'student-123';
        const assignmentId = 'assignment-123';

        it('should return feedback successfully', async () => {
            const feedback = 'Excellent work on the assignment!';
            mockGradesRepo.getFeedback.mockResolvedValue(feedback);

            const result = await service.getFeedback(studentId, assignmentId);

            expect(repo.getFeedback).toHaveBeenCalledWith(assignmentId, studentId);
            expect(result).toBe(feedback);
        });

        it('should return undefined when feedback not found', async () => {
            mockGradesRepo.getFeedback.mockResolvedValue(null);

            const result = await service.getFeedback(studentId, assignmentId);

            expect(repo.getFeedback).toHaveBeenCalledWith(assignmentId, studentId);
            expect(result).toBeUndefined();
        });

        it('should return undefined when feedback is empty string', async () => {
            mockGradesRepo.getFeedback.mockResolvedValue('');

            const result = await service.getFeedback(studentId, assignmentId);

            expect(repo.getFeedback).toHaveBeenCalledWith(assignmentId, studentId);
            expect(result).toBeUndefined();
        });

        it('should handle generic errors from repository', async () => {
            const error = new Error('Database error');
            mockGradesRepo.getFeedback.mockRejectedValue(error);

            await expect(service.getFeedback(studentId, assignmentId)).rejects.toThrow(Error);
            expect(repo.getFeedback).toHaveBeenCalledWith(assignmentId, studentId);
        });
    });

    describe('Integration Tests', () => {
        it('should handle complete grade lifecycle', async () => {
            // Create
            mockGradesRepo.createGrade.mockResolvedValue(mockGrade);
            const created = await service.createGrade(mockCreateGradeDto);
            expect(created.id).toBe(mockGrade.id);

            // Update
            const updatedGrade = { ...mockGrade, gradePercentage: 92.0 };
            mockGradesRepo.updateGrade.mockResolvedValue(updatedGrade);
            const updated = await service.updateGrade('student-123', 'assignment-123', mockUpdateGradeDto);
            expect(updated.gradePercentage).toBe(92.0);

            // Get Grade
            mockGradesRepo.getGrade.mockResolvedValue(updatedGrade);
            const gradePercentage = await service.getGrade('student-123', 'assignment-123');
            expect(gradePercentage).toBe(92.0);

            // Get Feedback
            mockGradesRepo.getFeedback.mockResolvedValue('Excellent work!');
            const feedback = await service.getFeedback('student-123', 'assignment-123');
            expect(feedback).toBe('Excellent work!');
        });

        it('should handle multiple grades workflow', async () => {
            const grades = [
                { ...mockGrade, id: 'grade-1', gradePercentage: 85.5 },
                { ...mockGrade, id: 'grade-2', gradePercentage: 92.0 },
                { ...mockGrade, id: 'grade-3', gradePercentage: 78.5 },
            ];

            // Create multiple grades
            for (const grade of grades) {
                mockGradesRepo.createGrade.mockResolvedValue(grade);
                const result = await service.createGrade({
                    ...mockCreateGradeDto,
                    gradePercentage: grade.gradePercentage,
                });
                expect(result.gradePercentage).toBe(grade.gradePercentage);
            }
        });

        it('should handle grade updates with partial data', async () => {
            const partialUpdateDto = {
                gradePercentage: 88.0,
            };
            const partiallyUpdatedGrade = { ...mockGrade, gradePercentage: 88.0 };
            mockGradesRepo.updateGrade.mockResolvedValue(partiallyUpdatedGrade);

            const result = await service.updateGrade('student-123', 'assignment-123', partialUpdateDto);

            expect(result.gradePercentage).toBe(88.0);
            expect(result.id).toBe(mockGrade.id);
        });
    });

    describe('Error Handling', () => {
        it('should handle BadRequestException from repository', async () => {
            mockGradesRepo.createGrade.mockRejectedValue(
                new BadRequestException('Invalid data')
            );

            await expect(service.createGrade(mockCreateGradeDto)).rejects.toThrow(
                BadRequestException
            );
        });

        it('should handle NotFoundException from repository', async () => {
            mockGradesRepo.updateGrade.mockRejectedValue(
                new NotFoundException('Grade not found')
            );

            await expect(service.updateGrade('invalid-id', 'invalid-id', mockUpdateGradeDto)).rejects.toThrow(
                NotFoundException
            );
        });

        it('should handle generic errors from repository', async () => {
            const error = new Error('Unexpected error');
            mockGradesRepo.getGrade.mockRejectedValue(error);

            await expect(service.getGrade('student-123', 'assignment-123')).rejects.toThrow(Error);
        });
    });

    describe('Edge Cases', () => {
        it('should handle grade with minimal data', async () => {
            const minimalDto = {
                gradePercentage: 75.0,
                gradedById: 'instructor-123',
                assignmentId: 'assignment-123',
                studentId: 'student-123',
            };
            const minimalGrade = { ...mockGrade, ...minimalDto };
            mockGradesRepo.createGrade.mockResolvedValue(minimalGrade);

            const result = await service.createGrade(minimalDto as GradesDTO);

            expect(result.gradePercentage).toBe(75.0);
        });

        it('should handle grade with maximum percentage', async () => {
            const maxGradeDto = { ...mockCreateGradeDto, gradePercentage: 100.0 };
            const maxGrade = { ...mockGrade, gradePercentage: 100.0 };
            mockGradesRepo.createGrade.mockResolvedValue(maxGrade);

            const result = await service.createGrade(maxGradeDto);

            expect(result.gradePercentage).toBe(100.0);
        });

        it('should handle grade with zero percentage', async () => {
            const zeroGradeDto = { ...mockCreateGradeDto, gradePercentage: 0.0 };
            const zeroGrade = { ...mockGrade, gradePercentage: 0.0 };
            mockGradesRepo.createGrade.mockResolvedValue(zeroGrade);

            const result = await service.createGrade(zeroGradeDto);

            expect(result.gradePercentage).toBe(0.0);
        });

        it('should handle null return from update', async () => {
            mockGradesRepo.updateGrade.mockResolvedValue(null);

            const result = await service.updateGrade('non-existent-id', 'non-existent-id', mockUpdateGradeDto);

            expect(result).toBeNull();
        });

        it('should handle null return from getGrade', async () => {
            mockGradesRepo.getGrade.mockResolvedValue(null);

            const result = await service.getGrade('non-existent-id', 'non-existent-id');

            expect(result).toBeUndefined();
        });

        it('should handle null return from getFeedback', async () => {
            mockGradesRepo.getFeedback.mockResolvedValue(null);

            const result = await service.getFeedback('non-existent-id', 'non-existent-id');

            expect(result).toBeUndefined();
        });

        it('should handle empty feedback string', async () => {
            mockGradesRepo.getFeedback.mockResolvedValue('');

            const result = await service.getFeedback('student-123', 'assignment-123');

            expect(result).toBeUndefined();
        });
    });
}); 
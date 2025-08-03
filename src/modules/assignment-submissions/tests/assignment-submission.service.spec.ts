import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import { AssignmentSubmissionService } from '../services/assignment-submission.service';
import { AssignmentSubmissionRepository } from '../repositories/assignment-submission.repository';
import { CreateAssignmentSubmissionDto, SubmissionFileDto } from '../dtos/assignment-submission.dto';
import { AssignmentSubmissionEntity } from '../entities/assignment-submission.entity';

describe('AssignmentSubmissionService', () => {
    let service: AssignmentSubmissionService;
    let mockRepository: any;

    const mockSubmissionId = uuidv7();
    const mockAssignmentId = uuidv7();
    const mockStudentId = uuidv7();

    const mockSubmissionFiles: SubmissionFileDto[] = [
        {
            filename: 'project_report.pdf',
            url: 'https://storage.example.com/files/project_report.pdf',
            size: 2048576,
            type: 'application/pdf',
        },
        {
            filename: 'source_code.zip',
            url: 'https://storage.example.com/files/source_code.zip',
            size: 15728640,
            type: 'application/zip',
        },
    ];

    const mockSubmissionEntity: AssignmentSubmissionEntity = {
        id: mockSubmissionId,
        assignment_id: mockAssignmentId,
        student_id: mockStudentId,
        submission_files: mockSubmissionFiles,
        submitted_at: new Date('2024-01-15T14:30:00Z'),
        comment: 'This is my assignment submission',
        created_at: new Date(),
        updated_at: new Date(),
        assignment: {} as any,
        student: {} as any,
    };

    beforeEach(async () => {
        mockRepository = {
            createSubmission: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            isSubmissionGraded: jest.fn(),
            viewSubmissionsByAssignment: jest.fn(),
            delete: jest.fn(),
            save: jest.fn(),
            create: jest.fn(),
            findOneBy: jest.fn(),
            update: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssignmentSubmissionService,
                {
                    provide: AssignmentSubmissionRepository,
                    useValue: mockRepository,
                },
            ],
        }).compile();

        service = module.get<AssignmentSubmissionService>(AssignmentSubmissionService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('createSubmission', () => {
        it('should create a submission successfully', async () => {
            const createDto: CreateAssignmentSubmissionDto = {
                assignment_id: mockAssignmentId,
                student_id: mockStudentId,
                submission_files: mockSubmissionFiles,
                submitted_at: new Date('2024-01-15T14:30:00Z'),
                comment: 'This is my assignment submission',
            };

            mockRepository.createSubmission.mockResolvedValue(mockSubmissionEntity);

            const result = await service.createSubmission(createDto);

            expect(mockRepository.createSubmission).toHaveBeenCalledWith(createDto);
            expect(result).toEqual(mockSubmissionEntity);
        });
    });

    describe('findAllSubmissions', () => {
        it('should return all submissions with relations', async () => {
            const mockSubmissions = [mockSubmissionEntity];
            mockRepository.find.mockResolvedValue(mockSubmissions);

            const result = await service.findAllSubmissions();

            expect(mockRepository.find).toHaveBeenCalledWith({
                select: {
                    assignment: {
                        id: true,
                    },
                    student: {
                        id: true,
                    },
                },
                relations: ['assignment', 'student'],
            });
            expect(result).toEqual(mockSubmissions);
        });
    });

    describe('findSubmissionById', () => {
        it('should find submission by id', async () => {
            mockRepository.findOne.mockResolvedValue(mockSubmissionEntity);

            const result = await service.findSubmissionById(mockSubmissionId);

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { id: mockSubmissionId },
                relations: ['assignment', 'student'],
            });
            expect(result).toEqual(mockSubmissionEntity);
        });

        it('should return null when submission not found', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            const result = await service.findSubmissionById(mockSubmissionId);

            expect(result).toBeNull();
        });
    });

    describe('findSubmissionsByAssignment', () => {
        it('should find submissions by assignment id', async () => {
            const mockSubmissions = [mockSubmissionEntity];
            mockRepository.find.mockResolvedValue(mockSubmissions);

            const result = await service.findSubmissionsByAssignment(mockAssignmentId);

            expect(mockRepository.find).toHaveBeenCalledWith({
                where: { assignment_id: mockAssignmentId },
                relations: ['assignment', 'student'],
            });
            expect(result).toEqual(mockSubmissions);
        });
    });

    describe('findSubmissionsByStudent', () => {
        it('should find submissions by student id', async () => {
            const mockSubmissions = [mockSubmissionEntity];
            mockRepository.find.mockResolvedValue(mockSubmissions);

            const result = await service.findSubmissionsByStudent(mockStudentId);

            expect(mockRepository.find).toHaveBeenCalledWith({
                where: { student_id: mockStudentId },
                relations: ['assignment', 'student'],
            });
            expect(result).toEqual(mockSubmissions);
        });
    });

    describe('findSubmissionByAssignmentAndStudent', () => {
        it('should find submission by assignment and student id', async () => {
            mockRepository.findOne.mockResolvedValue(mockSubmissionEntity);

            const result = await service.findSubmissionByAssignmentAndStudent(
                mockAssignmentId,
                mockStudentId
            );

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: {
                    assignment_id: mockAssignmentId,
                    student_id: mockStudentId,
                },
                relations: ['assignment', 'student'],
            });
            expect(result).toEqual(mockSubmissionEntity);
        });

        it('should return null when submission not found', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            const result = await service.findSubmissionByAssignmentAndStudent(
                mockAssignmentId,
                mockStudentId
            );

            expect(result).toBeNull();
        });
    });

    describe('checkIfStudentSubmittedAssignment', () => {
        it('should return true when student has submitted assignment', async () => {
            mockRepository.findOne.mockResolvedValue(mockSubmissionEntity);

            const result = await service.checkIfStudentSubmittedAssignment(
                mockAssignmentId,
                mockStudentId
            );

            expect(result).toBe(true);
        });

        it('should return false when student has not submitted assignment', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            const result = await service.checkIfStudentSubmittedAssignment(
                mockAssignmentId,
                mockStudentId
            );

            expect(result).toBe(false);
        });
    });

    describe('viewSubmissionsByAssignment', () => {
        it('should return submissions view data for an assignment', async () => {
            const mockSubmissionsView = [
                {
                    submissionId: mockSubmissionId,
                    studentName: 'John Doe',
                    submittedAt: new Date('2024-01-15T14:30:00Z'),
                    fileUrl: mockSubmissionFiles,
                    comment: 'This is my assignment submission',
                    grade: '85/100',
                    status: 'Pass',
                },
            ];

            mockRepository.viewSubmissionsByAssignment.mockResolvedValue(mockSubmissionsView);

            const result = await service.viewSubmissionsByAssignment(mockAssignmentId);

            expect(mockRepository.viewSubmissionsByAssignment).toHaveBeenCalledWith(mockAssignmentId);
            expect(result).toEqual(mockSubmissionsView);
        });
    });

    describe('deleteSubmission', () => {
        it('should delete submission successfully when not graded', async () => {
            mockRepository.findOne.mockResolvedValue(mockSubmissionEntity);
            mockRepository.isSubmissionGraded.mockResolvedValue(false);
            mockRepository.delete.mockResolvedValue({ affected: 1 });

            await service.deleteSubmission(mockSubmissionId);

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { id: mockSubmissionId },
                relations: ['assignment', 'student'],
            });
            expect(mockRepository.isSubmissionGraded).toHaveBeenCalledWith(
                mockSubmissionEntity.assignment_id,
                mockSubmissionEntity.student_id
            );
            expect(mockRepository.delete).toHaveBeenCalledWith(mockSubmissionId);
        });

        it('should throw NotFoundException when submission not found', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            await expect(service.deleteSubmission(mockSubmissionId)).rejects.toThrow(
                new NotFoundException('Submission not found')
            );

            expect(mockRepository.isSubmissionGraded).not.toHaveBeenCalled();
            expect(mockRepository.delete).not.toHaveBeenCalled();
        });

        it('should throw ConflictException when trying to delete graded submission', async () => {
            mockRepository.findOne.mockResolvedValue(mockSubmissionEntity);
            mockRepository.isSubmissionGraded.mockResolvedValue(true);

            await expect(service.deleteSubmission(mockSubmissionId)).rejects.toThrow(
                new ConflictException('Cannot delete graded submission')
            );

            expect(mockRepository.delete).not.toHaveBeenCalled();
        });
    });
});
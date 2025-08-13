import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import { AssignmentService } from '../services/assignment.service';
import { AssignmentRepo } from '../repositories/assignment.repository';
import { assignmentDTO } from '../dtos/create-assignment.dto';
import { UpdateAssDto } from '../dtos/update-assignment.dto';
import { AssignmentEntity } from '../entities/assignment.entity';

describe('AssignmentService', () => {
    let service: AssignmentService;
    let mockRepository: any;

    const mockAssignmentId = uuidv7();
    const mockInstructorId = uuidv7();
    const mockScheduledProgramId = uuidv7();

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
    };

    beforeEach(async () => {
        mockRepository = {
            createAssignment: jest.fn(),
            updateAssignment: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            findOneBy: jest.fn(),
            delete: jest.fn(),
            save: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssignmentService,
                {
                    provide: AssignmentRepo,
                    useValue: mockRepository,
                },
            ],
        }).compile();

        service = module.get<AssignmentService>(AssignmentService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('addAssignment', () => {
        it('should create an assignment successfully', async () => {
            const createDto: assignmentDTO = {
                title: 'Final Project Assignment',
                requirements: 'Must include user authentication, database integration, and responsive design',
                scheduledProgramId: mockScheduledProgramId,
                endDate: new Date('2024-01-15T23:59:59.000Z'),
                startDate: new Date('2024-01-01T00:00:00.000Z'),
                createdById: mockInstructorId,
            };

            mockRepository.createAssignment.mockResolvedValue(mockAssignmentEntity);

            const result = await service.addAssignment(createDto);

            expect(mockRepository.createAssignment).toHaveBeenCalledWith(createDto);
            expect(result).toEqual(mockAssignmentEntity);
        });
    });

    describe('editAssignment', () => {
        it('should update an assignment successfully', async () => {
            const updateDto: UpdateAssDto = {
                title: 'Updated Final Project Assignment',
                requirements: 'Updated requirements for the assignment',
                endDate: new Date('2024-01-20T23:59:59.000Z'),
                startDate: new Date('2024-01-05T00:00:00.000Z'),
            };

            const updatedAssignment = {
                ...mockAssignmentEntity,
                title: 'updated final project assignment',
                requirements: 'Updated requirements for the assignment',
                endDate: new Date('2024-01-20T23:59:59.000Z'),
                startDate: new Date('2024-01-05T00:00:00.000Z'),
            };

            mockRepository.updateAssignment.mockResolvedValue(updatedAssignment);

            const result = await service.editAssignment(mockAssignmentId, updateDto);

            expect(mockRepository.updateAssignment).toHaveBeenCalledWith(mockAssignmentId, updateDto);
            expect(result).toEqual(updatedAssignment);
        });

        it('should return null when assignment not found for update', async () => {
            const updateDto: UpdateAssDto = {
                title: 'Updated Assignment',
            };

            mockRepository.updateAssignment.mockResolvedValue(null);

            const result = await service.editAssignment(mockAssignmentId, updateDto);

            expect(result).toBeNull();
        });
    });

    describe('deleteAssignment', () => {
        it('should delete an assignment successfully', async () => {
            mockRepository.findOneBy.mockResolvedValue(mockAssignmentEntity);
            mockRepository.delete.mockResolvedValue({ affected: 1 });

            await service.deleteAssignment(mockAssignmentId);

            expect(mockRepository.findOneBy).toHaveBeenCalledWith({ id: mockAssignmentId });
            expect(mockRepository.delete).toHaveBeenCalledWith(mockAssignmentId);
        });

        it('should throw NotFoundException when assignment not found for deletion', async () => {
            mockRepository.findOneBy.mockResolvedValue(null);

            await expect(service.deleteAssignment(mockAssignmentId)).rejects.toThrow(
                'entity_not_found'
            );

            expect(mockRepository.delete).not.toHaveBeenCalled();
        });
    });

    describe('findAllAssignments', () => {
        it('should return all assignments with relations', async () => {
            const mockAssignments = [mockAssignmentEntity];
            mockRepository.find.mockResolvedValue(mockAssignments);

            const result = await service.findAllAssignments();

            expect(mockRepository.find).toHaveBeenCalledWith({
                relations: {
                    scheduledProgram: true,
                    createdBy: true,
                },
            });
            expect(result).toEqual(mockAssignments);
        });
    });

    describe('findAssignmentById', () => {
        it('should find assignment by id', async () => {
            mockRepository.findOne.mockResolvedValue(mockAssignmentEntity);

            const result = await service.findAssignmentById(mockAssignmentId);

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { id: mockAssignmentId },
                relations: {
                    scheduledProgram: true,
                    createdBy: true,
                },
            });
            expect(result).toEqual(mockAssignmentEntity);
        });

        it('should throw NotFoundException when assignment not found', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            await expect(service.findAssignmentById(mockAssignmentId)).rejects.toThrow(
                'Assignment not found'
            );
        });
    });

    describe('findAssignmentsByScheduledProgram', () => {
        it('should find assignments by scheduled program id', async () => {
            const mockAssignments = [mockAssignmentEntity];
            mockRepository.find.mockResolvedValue(mockAssignments);

            const result = await service.findAssignmentsByScheduledProgram(mockScheduledProgramId);

            expect(mockRepository.find).toHaveBeenCalledWith({
                where: { scheduledProgramId: mockScheduledProgramId },
                relations: {
                    scheduledProgram: true,
                    createdBy: true,
                },
                order: {
                    startDate: 'ASC',
                },
            });
            expect(result).toEqual(mockAssignments);
        });

        it('should return empty array when no assignments found for scheduled program', async () => {
            mockRepository.find.mockResolvedValue([]);

            const result = await service.findAssignmentsByScheduledProgram(mockScheduledProgramId);

            expect(result).toEqual([]);
        });
    });
});
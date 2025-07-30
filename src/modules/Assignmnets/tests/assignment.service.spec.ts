import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AssignmentService } from '../services/Assignment.service';
import { AssignmentRepo } from '../Repositories/assignment.repo';
import { AssignmentEntity } from '../Entites/assignment.enitiy';
import { assignmentDTO } from '../DTOs/assignmnet.dto';
import { UpdateAssDto } from '../DTOs/updateAssDto';

describe('AssignmentService', () => {
    let service: AssignmentService;
    let repository: jest.Mocked<AssignmentRepo>;

    const mockAssignmentEntity: AssignmentEntity = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        title: 'test assignment',
        requirements: 'Test requirements',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-15'),
        scheduledProgramId: 'program-123',
        createdById: 'instructor-123',
        createdAt: new Date(),
        updatedAt: new Date(),
        scheduledProgram: null,
        createdBy: null,
        submissions: [],
        grades: []
    };

    const mockCreateAssignmentDto: assignmentDTO = {
        title: 'Test Assignment',
        requirements: 'Test requirements',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-01-15'),
        scheduledProgramId: 'program-123',
        createdById: 'instructor-123'
    };

    const mockUpdateAssignmentDto: UpdateAssDto = {
        title: 'Updated Assignment',
        requirements: 'Updated requirements'
    };

    beforeEach(async () => {
        const mockRepo = {
            createAssignment: jest.fn(),
            updateAssignment: jest.fn(),
            deleteAssignment: jest.fn(),
            findAll: jest.fn(),
            findAssignmentById: jest.fn(),
            findAssignmentsByScheduledProgram: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AssignmentService,
                {
                    provide: AssignmentRepo,
                    useValue: mockRepo,
                },
            ],
        }).compile();

        service = module.get<AssignmentService>(AssignmentService);
        repository = module.get(AssignmentRepo);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('addAssignment', () => {
        it('should create and return a new assignment', async () => {
            repository.createAssignment.mockResolvedValue(mockAssignmentEntity);

            const result = await service.addAssignment(mockCreateAssignmentDto);

            expect(repository.createAssignment).toHaveBeenCalledWith(mockCreateAssignmentDto);
            expect(result).toEqual(mockAssignmentEntity);
        });

        it('should throw an error if repository fails', async () => {
            const error = new Error('Database error');
            repository.createAssignment.mockRejectedValue(error);

            await expect(service.addAssignment(mockCreateAssignmentDto)).rejects.toThrow(error);
        });
    });

    describe('editAssignment', () => {
        it('should update and return the assignment', async () => {
            const updatedAssignment = { ...mockAssignmentEntity, ...mockUpdateAssignmentDto };
            repository.updateAssignment.mockResolvedValue(updatedAssignment);

            const result = await service.editAssignment(mockAssignmentEntity.id, mockUpdateAssignmentDto);

            expect(repository.updateAssignment).toHaveBeenCalledWith(mockAssignmentEntity.id, mockUpdateAssignmentDto);
            expect(result).toEqual(updatedAssignment);
        });

        it('should return null if assignment is not found', async () => {
            repository.updateAssignment.mockResolvedValue(null);

            const result = await service.editAssignment('non-existent-id', mockUpdateAssignmentDto);

            expect(result).toBeNull();
        });
    });

    describe('deleteAssignment', () => {
        it('should delete assignment successfully', async () => {
            repository.deleteAssignment.mockResolvedValue(undefined);

            await service.deleteAssignment(mockAssignmentEntity.id);

            expect(repository.deleteAssignment).toHaveBeenCalledWith(mockAssignmentEntity.id);
        });

        it('should propagate errors from repository', async () => {
            const error = new Error('Delete failed');
            repository.deleteAssignment.mockRejectedValue(error);

            await expect(service.deleteAssignment(mockAssignmentEntity.id)).rejects.toThrow(error);
        });
    });

    describe('findAllAssignments', () => {
        it('should return all assignments', async () => {
            const assignments = [mockAssignmentEntity];
            repository.findAll.mockResolvedValue(assignments);

            const result = await service.findAllAssignments();

            expect(repository.findAll).toHaveBeenCalled();
            expect(result).toEqual(assignments);
        });

        it('should return empty array when no assignments exist', async () => {
            repository.findAll.mockResolvedValue([]);

            const result = await service.findAllAssignments();

            expect(result).toEqual([]);
        });
    });

    describe('findAssignmentById', () => {
        it('should return assignment when found', async () => {
            repository.findAssignmentById.mockResolvedValue(mockAssignmentEntity);

            const result = await service.findAssignmentById(mockAssignmentEntity.id);

            expect(repository.findAssignmentById).toHaveBeenCalledWith(mockAssignmentEntity.id);
            expect(result).toEqual(mockAssignmentEntity);
        });

        it('should throw NotFoundException when assignment is not found', async () => {
            repository.findAssignmentById.mockResolvedValue(null);

            await expect(service.findAssignmentById('non-existent-id')).rejects.toThrow(
                new NotFoundException({ message: 'Assignment not found' })
            );
        });
    });

    describe('findAssignmentsByScheduledProgram', () => {
        it('should return assignments for a scheduled program', async () => {
            const assignments = [mockAssignmentEntity];
            repository.findAssignmentsByScheduledProgram.mockResolvedValue(assignments);

            const result = await service.findAssignmentsByScheduledProgram('program-123');

            expect(repository.findAssignmentsByScheduledProgram).toHaveBeenCalledWith('program-123');
            expect(result).toEqual(assignments);
        });

        it('should return empty array when no assignments exist for scheduled program', async () => {
            repository.findAssignmentsByScheduledProgram.mockResolvedValue([]);

            const result = await service.findAssignmentsByScheduledProgram('program-123');

            expect(result).toEqual([]);
        });
    });
});
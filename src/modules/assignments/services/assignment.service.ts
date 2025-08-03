import { Injectable, NotFoundException } from "@nestjs/common";
import { AssignmentRepo } from "../Repositories/assignment.repo";
import { AbstractService } from "@src/common";
import { AssignmentEntity } from "../entities/assignment.entity";
import { assignmentDTO } from "../DTOs/assignment.dto";
import { UpdateAssDto } from "../DTOs/update-assignment.dto";

@Injectable()
export class AssignmentService extends AbstractService<AssignmentEntity> {
    constructor(private assignmentRepo: AssignmentRepo) { super(assignmentRepo) }

    async addAssignment(createAssignmentDto: assignmentDTO): Promise<AssignmentEntity> {
        const assignment = await this.assignmentRepo.createAssignment(createAssignmentDto);
        return assignment;
    }

    async editAssignment(id: string, updateAssignmentDto: UpdateAssDto): Promise<AssignmentEntity | null> {
        const assignment = await this.assignmentRepo.updateAssignment(id, updateAssignmentDto);
        return assignment;
    }

    async deleteAssignment(id: string): Promise<void> {
        const assignment = await this.findOneBy({ id });

        if (!assignment) {
            throw new NotFoundException({ message: 'Assignment not found' });
        }

        await this.assignmentRepo.delete(id);
    }

    async findAllAssignments(): Promise<AssignmentEntity[]> {
        return await this.assignmentRepo.find({
            relations: {
                scheduledProgram: true,
                createdBy: true
            }
        });
    }

    async findAssignmentById(id: string): Promise<AssignmentEntity | null> {
        const assignment = await this.assignmentRepo.findOne({
            where: { id },
            relations: {
                scheduledProgram: true,
                createdBy: true
            }
        });

        if (!assignment) {
            throw new NotFoundException({ message: 'Assignment not found' });
        }
        return assignment;
    }

    async findAssignmentsByScheduledProgram(scheduledProgramId: string): Promise<AssignmentEntity[]> {
        return await this.assignmentRepo.find({
            where: { scheduledProgramId },
            relations: {
                scheduledProgram: true,
                createdBy: true
            },
            order: {
                startDate: 'ASC'
            }
        });

    }
}
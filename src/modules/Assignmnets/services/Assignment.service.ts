import { Injectable, NotFoundException } from "@nestjs/common";
import { AssignmentRepo } from "../Repositories/assignment.repo";
import { AbstractService } from "@src/common";
import { AssignmentEntity } from "../Entites/assignment.enitiy";
import { assignmentDTO } from "../DTOs/assignmnet.dto";
import { UpdateAssDto } from "../DTOs/updateAssDto";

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
        await this.assignmentRepo.deleteAssignment(id);
    }

    async findAllAssignments(): Promise<AssignmentEntity[]> {
        const assignments = await this.assignmentRepo.findAll();
        return assignments;
    }

    async findAssignmentById(id: string): Promise<AssignmentEntity | null> {
        const assignment = await this.assignmentRepo.findAssignmentById(id);
        if (!assignment) {
            throw new NotFoundException({ message: 'Assignment not found' });
        }
        return assignment;
    }

    async findAssignmentsByScheduledProgram(scheduledProgramId: string): Promise<AssignmentEntity[]> {
        const assignments = await this.assignmentRepo.findAssignmentsByScheduledProgram(scheduledProgramId);
        return assignments;
    }
}
import { Injectable } from '@nestjs/common'
import { Role } from '@src/common/enums/role.enum'
import { Pagination } from '@src/common/dtos/pagination.dto'
import { FindManyOptions, ILike } from 'typeorm'
import { ManagementEntity } from '../entities/management.entity'
import { ManagementService } from './management.service'
import { InstructorFilterDto } from '../dtos/instructor-filter.dto'
import { InstructorPaginatedResponseDto } from '../dtos/instructor-response.dto'
import { UpdateInstructorDto } from '../dtos/update-instructor.dto'
import { CreateInstructorDto } from '@src/modules/auth/dtos/create-instructor.dto'

@Injectable()
export class InstructorService {
  constructor(private readonly managementService: ManagementService) { }

  async findAllInstructors(
    filter: InstructorFilterDto,
    pagination: Pagination,
  ): Promise<InstructorPaginatedResponseDto> {
    const conditions: FindManyOptions<ManagementEntity>['where'] = {
      role: Role.INSTRUCTOR,
      ...filter.toWhereClause(),
    }

    return this.managementService.findAllWithPagination(
      conditions,
      [],
      pagination,
    )
  }

  async findInstructorById(id: string): Promise<ManagementEntity> {
    return this.managementService.findOneBy({ id, role: Role.INSTRUCTOR })
  }

  async createInstructor(createInstructorDto: CreateInstructorDto): Promise<ManagementEntity> {
    const instructorData = {
      ...createInstructorDto,
      role: Role.INSTRUCTOR,
      isActive: true,
      password: '', // Will be set through invitation flow
    }

    return this.managementService.create(instructorData)
  }

  async updateInstructor(id: string, updateInstructorDto: UpdateInstructorDto): Promise<ManagementEntity> {
    // Update the instructor using conditions-based update
    const updatedInstructor = await this.managementService.updateBy(
      { id, role: Role.INSTRUCTOR },
      updateInstructorDto
    )

    if (!updatedInstructor) {
      throw new Error('Instructor not found')
    }

    return updatedInstructor
  }

  async deleteInstructor(id: string): Promise<void> {
    // Soft delete the instructor using conditions-based delete
    await this.managementService.softDeleteBy({ id, role: Role.INSTRUCTOR })
  }

  async searchInstructorsByName(name: string): Promise<ManagementEntity[]> {
    const conditions: FindManyOptions<ManagementEntity>['where'] = {
      role: Role.INSTRUCTOR,
      name: ILike(`%${name}%`),
    }

    const result = await this.managementService.findAllWithPagination(
      conditions,
      [],
      { skip: 0, limit: 50, page: 0, sortKey: 'name', sortAsc: 'ASC' },
    )

    return result.items
  }
}
import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { Injectable, Logger } from '@nestjs/common'
import { FindManyOptions, Like } from 'typeorm'
import {
  CreateInstructorDto,
  InstructorFilterDto,
  UpdateInstructorDto,
} from '../dtos'
import { InstructorEntity } from '../entities/instructor.entity'
import { InstructorRepository } from '../repositories/instructor.repository'

@Injectable()
export class InstructorService extends AbstractService<InstructorEntity> {
  protected readonly logger = new Logger(InstructorService.name)

  constructor(private readonly instructorRepository: InstructorRepository) {
    super(instructorRepository)
  }

  async createInstructor(createDto: CreateInstructorDto): Promise<InstructorEntity> {
    await this.validateUniqueEmail(createDto.email)
    return await this.create(createDto)
  }

  async updateInstructor(
    id: string,
    updateDto: UpdateInstructorDto,
  ): Promise<InstructorEntity> {
    const instructor = await this.findOneBy({ id })

    if (updateDto.email && updateDto.email !== instructor.email) {
      await this.validateUniqueEmail(updateDto.email)
    }

    Object.assign(instructor, updateDto)
    return await this.instructorRepository.save(instructor)
  }

  async findFilteredInstructors(
    filter: InstructorFilterDto,
    pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: InstructorEntity[] }> {
    const whereClause = this.buildWhereClause(filter)
    return await this.findAllWithPagination(whereClause, [], pagination)
  }

  async findInstructorsByName(name: string): Promise<InstructorEntity[]> {
    return await this.findMany({ name: Like(`%${name}%`) })
  }

  async findInstructorsByEmail(email: string): Promise<InstructorEntity[]> {
    return await this.findMany({ email: Like(`%${email}%`) })
  }

  async findInstructorByEmail(email: string): Promise<InstructorEntity | null> {
    return await this.instructorRepository.findOneBy({ email })
  }

  private buildWhereClause(
    filter: InstructorFilterDto,
  ): FindManyOptions<InstructorEntity>['where'] {
    const baseWhere = filter.toWhereClause()
    const instructorWhere: any = { ...baseWhere }

    if (filter.name_search) {
      instructorWhere.name = Like(`%${filter.name_search}%`)
    }

    if (filter.email_search) {
      instructorWhere.email = Like(`%${filter.email_search}%`)
    }

    return instructorWhere
  }

  private async validateUniqueEmail(email: string): Promise<void> {
    const existingInstructor = await this.instructorRepository.findOneBy({ email })
    if (existingInstructor) {
      throw new Error(`Instructor with email '${email}' already exists`)
    }
  }
} 
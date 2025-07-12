import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { ProgramLevel } from '@common/enums'
import { Injectable, Logger } from '@nestjs/common'
import { FindManyOptions, In, Like } from 'typeorm'
import { TagRepository } from '../../tags/repositories/tag.repository'
import { CreateProgramDto, ProgramFilterDto, UpdateProgramDto } from '../dtos'
import { ProgramEntity } from '../entities/program.entity'
import { ProgramRepository } from '../repositories/program.repository'

@Injectable()
export class ProgramService extends AbstractService<ProgramEntity> {
  protected readonly logger = new Logger(ProgramService.name)

  constructor(
    private readonly programRepository: ProgramRepository,
    private readonly tagRepository: TagRepository,
  ) {
    super(programRepository)
  }

  async createProgram(createDto: CreateProgramDto): Promise<ProgramEntity> {
    const { tag_ids, ...programData } = createDto

    await this.validateUniqueTitle(programData.title)

    const program = this.programRepository.create(programData)

    if (tag_ids?.length) {
      const tags = await this.validateAndGetTags(tag_ids)
      program.tags = tags
    }

    return await this.programRepository.save(program)
  }

  async updateProgram(
    id: string,
    updateDto: UpdateProgramDto,
  ): Promise<ProgramEntity> {
    const program = await this.findOneBy({ id })
    const { tag_ids, ...updateData } = updateDto

    if (updateData.title && updateData.title !== program.title) {
      await this.validateUniqueTitle(updateData.title)
    }

    Object.assign(program, updateData)

    if (tag_ids !== undefined) {
      if (tag_ids.length === 0) {
        program.tags = []
      } else {
        const tags = await this.validateAndGetTags(tag_ids)
        program.tags = tags
      }
    }

    return await this.programRepository.save(program)
  }

  async findFilteredPrograms(
    filter: ProgramFilterDto,
    pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: ProgramEntity[] }> {
    const whereClause = this.buildWhereClause(filter)
    const relations = ['tags']

    return await this.findAllWithPagination(whereClause, relations, pagination)
  }

  async findProgramWithSessions(id: string): Promise<ProgramEntity> {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['tags'],
    })

    if (!program) {
      throw this.createNotFoundException(id)
    }

    return program
  }

  async findProgramsByLevel(level: ProgramLevel): Promise<ProgramEntity[]> {
    return await this.programRepository.find({
      where: { level },
      relations: ['tags'],
      order: { created_at: 'DESC' },
    })
  }

  private buildWhereClause(
    filter: ProgramFilterDto,
  ): FindManyOptions<ProgramEntity>['where'] {
    const baseWhere = filter.toWhereClause()
    const programWhere: any = { ...baseWhere }

    if (filter.title_search) {
      programWhere.title = Like(`%${filter.title_search}%`)
    }

    if (filter.level) {
      programWhere.level = filter.level
    }

    if (filter.tag_ids?.length) {
      programWhere.tags = { id: In(filter.tag_ids) }
    }

    return programWhere
  }

  private async validateUniqueTitle(title: string): Promise<void> {
    const existingProgram = await this.programRepository.findOne({
      where: { title },
    })

    if (existingProgram) {
      throw new Error(`Program with title "${title}" already exists`)
    }
  }

  private async validateAndGetTags(tagIds: string[]): Promise<any[]> {
    const tags = await this.tagRepository.find({
      where: { id: In(tagIds) },
    })

    const foundTagIds = tags.map(tag => tag.id)
    const missingTagIds = tagIds.filter(id => !foundTagIds.includes(id))

    if (missingTagIds.length > 0) {
      throw new Error(`Tags not found: ${missingTagIds.join(', ')}`)
    }

    return tags
  }

  private createNotFoundException(id: string): Error {
    return new Error(`Program with ID "${id}" not found`)
  }
}

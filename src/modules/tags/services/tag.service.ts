import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { Injectable, Logger } from '@nestjs/common'
import { FindManyOptions, Like } from 'typeorm'
import { CreateTagDto, TagFilterDto, UpdateTagDto } from '../dtos'
import { TagEntity } from '../entities/tag.entity'
import { TagRepository } from '../repositories/tag.repository'

@Injectable()
export class TagService extends AbstractService<TagEntity> {
  protected readonly logger = new Logger(TagService.name)

  constructor(private readonly tagRepository: TagRepository) {
    super(tagRepository)
  }

  async createTag(createDto: CreateTagDto): Promise<TagEntity> {
    await this.validateUniqueTagName(createDto.name)
    return await this.create(createDto)
  }

  async updateTag(id: string, updateDto: UpdateTagDto): Promise<TagEntity> {
    const tag = await this.findOneBy({ id })

    if (updateDto.name && updateDto.name !== tag.name) {
      await this.validateUniqueTagName(updateDto.name)
    }

    Object.assign(tag, updateDto)
    return await this.tagRepository.save(tag)
  }

  async findFilteredTags(
    filter: TagFilterDto,
    pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: TagEntity[] }> {
    const whereClause = this.buildWhereClause(filter)
    return await this.findAllWithPagination(whereClause, [], pagination)
  }

  async findTagsByName(name: string): Promise<TagEntity[]> {
    return await this.findMany({ name: Like(`%${name}%`) })
  }

  async findTagsByIds(ids: string[]): Promise<TagEntity[]> {
    if (ids.length === 0) return []
    return await this.tagRepository.findByIds(ids)
  }

  private buildWhereClause(filter: TagFilterDto): FindManyOptions<TagEntity>['where'] {
    const baseWhere = filter.toWhereClause()
    const tagWhere: any = { ...baseWhere }

    if (filter.name_search) {
      tagWhere.name = Like(`%${filter.name_search}%`)
    }

    return tagWhere
  }

  private async validateUniqueTagName(name: string): Promise<void> {
    const existingTag = await this.tagRepository.findOneBy({ name })
    if (existingTag) {
      throw new Error(`Tag with name '${name}' already exists`)
    }
  }
} 
import { ConflictException, Injectable, Logger } from '@nestjs/common'
import { FindOptionsSelect, In, Like } from 'typeorm'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { Pagination } from '../../../common/dtos/pagination.dto'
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
    const normalizedName = createDto.name.toLowerCase()
    await this.validateUniqueTagName(normalizedName)
    return await this.create({ ...createDto, name: normalizedName })
  }

  async updateTag(id: string, updateDto: UpdateTagDto): Promise<TagEntity> {
    const tag = await this.findOneBy({ id })

    if (updateDto.name && updateDto.name !== tag.name) {
      const normalizedName = updateDto.name.toLowerCase()
      await this.validateUniqueTagName(normalizedName)
      updateDto.name = normalizedName
    }

    Object.assign(tag, updateDto)
    return await this.tagRepository.save(tag)
  }

  async findFilteredTags(
    filter: TagFilterDto,
    pagination: Pagination,
    select: FindOptionsSelect<TagEntity>
  ): Promise<{ totalCount: number; pages: number; items: TagEntity[] }> {
    const whereClause = filter.toWhereClause()
    return await this.findAllWithPagination(whereClause, [], pagination, select)
  }

  async findTagsByName(name: string): Promise<TagEntity[]> {
    return await this.findMany({ name: Like(`%${name}%`) })
  }

  async findTagsByIds(ids: string[]): Promise<TagEntity[]> {
    if (ids.length === 0) return []
    return await this.tagRepository.findBy({ id: In(ids) })
  }

  private async validateUniqueTagName(name: string): Promise<void> {
    const existingTag = await this.tagRepository.findOneBy({ name })
    if (existingTag) {
      throw new ConflictException(`Tag with name '${name}' already exists`)
    }
  }
}

import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { AbstractRepository } from '../../../common/abstract/abstract-repository'
import { ProgramEntity } from '../entities/program.entity'

@Injectable()
export class ProgramRepository extends AbstractRepository<ProgramEntity> {
  constructor(private dataSource: DataSource) {
    super(ProgramEntity, dataSource.createEntityManager())
  }

  async findWithTags(id: string): Promise<ProgramEntity | null> {
    return this.findOne({
      where: { id },
      relations: ['tags', 'sessions', 'sessions.session_materials'],
      order: {
        sessions: {
          session_number: 'ASC',
        },
      },
    })
  }

  async findAllWithTags(): Promise<ProgramEntity[]> {
    return this.find({
      relations: ['tags', 'sessions', 'sessions.session_materials'],
      order: {
        created_at: 'DESC',
        sessions: {
          session_number: 'ASC',
        },
      },
    })
  }

  async findWithFullRelations(id: string): Promise<ProgramEntity | null> {
    return this.findOne({
      where: { id },
      relations: ['tags', 'sessions', 'sessions.session_material'],
      order: {
        sessions: {
          session_number: 'ASC',
        },
      },
    })
  }

  async findProgramsWithTagsOptimized(
    tagIds: string[],
  ): Promise<ProgramEntity[]> {
    return this.createQueryBuilder('program')
      .leftJoinAndSelect('program.tags', 'tag')
      .leftJoinAndSelect('program.sessions', 'session')
      .leftJoinAndSelect('session.session_materials', 'session_materials')
      .where('tag.id IN (:...tagIds)', { tagIds })
      .orderBy('program.created_at', 'DESC')
      .addOrderBy('session.session_number', 'ASC')
      .getMany()
  }

  async findProgramsWithPagination(
    skip: number,
    take: number,
    includeRelations = true,
  ): Promise<{ items: ProgramEntity[]; totalCount: number }> {
    const queryBuilder = this.createQueryBuilder('program')

    if (includeRelations) {
      queryBuilder
        .leftJoinAndSelect('program.tags', 'tag')
        .leftJoinAndSelect('program.sessions', 'session')
        .leftJoinAndSelect('session.session_material', 'session_material')
        .orderBy('program.created_at', 'DESC')
        .addOrderBy('session.session_number', 'ASC')
    } else {
      queryBuilder.orderBy('program.created_at', 'DESC')
    }

    queryBuilder.skip(skip).take(take)

    const [items, totalCount] = await queryBuilder.getManyAndCount()

    return {
      items,
      totalCount,
    }
  }
}

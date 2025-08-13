import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { DeepPartial, FindManyOptions, FindOptionsSelect, FindOptionsWhere } from 'typeorm'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { Pagination } from '../dtos/pagination.dto'
import { ExceptionFactory } from '../exceptions/custom-exceptions'
import { AbstractEntity } from './abstract-entity'
import { AbstractRepository } from './abstract-repository'

@Injectable()
export abstract class AbstractService<T extends AbstractEntity> {
  protected readonly logger = new Logger(this.constructor.name)

  protected constructor(private readonly repository: AbstractRepository<T>) { }

  protected get entityName(): string {
    const target = this.repository.target
    let name: string

    if (typeof target === 'string') {
      name = target
    } else if (typeof target === 'function') {
      name = target.name
    } else {
      return 'Entity'
    }

    // Remove common suffix like 'Entity'
    return name.replace(/entity$/i, '')
  }

  async findAllWithPagination(
    conditions: FindManyOptions<T>['where'] = {},
    relations: string[] = [],
    pagination: Pagination,
    select: unknown | undefined = undefined,
  ): Promise<{ totalCount: number; pages: number; items: T[] }> {
    try {
      const { items, totalCount } = await this.repository.findAllWithPagination(
        conditions,
        relations,
        pagination.skip,
        pagination.limit,
        pagination.sortKey,
        pagination.sortAsc,
        select as unknown as FindOptionsSelect<T>,
      )

      return {
        totalCount,
        pages: Math.ceil(totalCount / pagination.limit),
        items,
      }
    } catch (error: any) {
      this.logger.error(`Failed to fetch ${this.entityName.toLowerCase()} data:`, error)

      if (error.name === 'QueryFailedError') {
        if (error.message.includes('relation') || error.message.includes('column')) {
          throw ExceptionFactory.dependency('database_schema', `Invalid query: ${error.message}`)
        }
      }

      // Re-throw custom exceptions
      if (error.message?.includes('_not_found') || error.message?.includes('_validation')) {
        throw error
      }

      throw ExceptionFactory.businessRule('database_operation_failed', error.message)
    }
  }

  async findOneBy(conditions: FindOptionsWhere<T>): Promise<T> {
    const entity: T | null = await this.repository.findOneBy(conditions)
    if (!entity) {
      throw ExceptionFactory.notFound(this.entityName, conditions)
    }
    return entity
  }

  async findOneByOrNull(conditions: FindOptionsWhere<T>): Promise<T | null> {
    return await this.repository.findOneBy(conditions)
  }

  async create(createDto: DeepPartial<T>): Promise<T> {
    try {
      const entity = this.repository.create(createDto)
      const savedEntity: T = await this.repository.save(entity)

      if (!savedEntity) {
        throw ExceptionFactory.businessRule(
          'entity_creation_failed',
          `Failed to create ${this.entityName.toLowerCase()}`,
        )
      }

      this.logger.debug(`Created ${this.entityName.toLowerCase()} with ID: ${savedEntity.id}`)
      return savedEntity
    } catch (error: any) {
      // Only log unexpected errors, not business logic exceptions
      if (
        !(error instanceof NotFoundException) &&
        !(error instanceof ConflictException) &&
        !(error instanceof BadRequestException)
      ) {
        this.logger.error(`Failed to create ${this.entityName.toLowerCase()}:`, error)
      }

      // Handle constraint violations
      if (error.name === 'QueryFailedError') {
        if (error.message.includes('duplicate key')) {
          throw ExceptionFactory.conflict(this.entityName, 'unique_constraint', 'duplicate_value')
        }
        if (error.message.includes('foreign key')) {
          throw ExceptionFactory.dependency('foreign_key_constraint')
        }
      }

      throw error
    }
  }

  async updateBy(
    conditions: FindOptionsWhere<T>,
    updateDto: QueryDeepPartialEntity<T>,
  ): Promise<T | null> {
    try {
      const result = await this.repository.updateBy(conditions, updateDto)

      if (!result.updateResult.affected) {
        throw ExceptionFactory.notFound(this.entityName, conditions)
      }

      this.logger.debug(`Updated ${this.entityName.toLowerCase()} with conditions:`, conditions)
      return result.updatedEntity
    } catch (error: any) {
      // Only log unexpected errors, not business logic exceptions
      if (
        !(error instanceof NotFoundException) &&
        !(error instanceof ConflictException) &&
        !(error instanceof BadRequestException)
      ) {
        this.logger.error(`Failed to update ${this.entityName.toLowerCase()}:`, error)
      }

      // Handle constraint violations
      if (error.name === 'QueryFailedError' && error.message.includes('duplicate key')) {
        throw ExceptionFactory.conflict(this.entityName, 'unique_constraint', 'duplicate_value')
      }

      throw error
    }
  }

  async softDeleteBy(conditions: FindOptionsWhere<T>) {
    const result = await this.repository.softDelete(conditions)

    if (!result.affected) {
      throw ExceptionFactory.notFound(this.entityName, conditions)
    }

    this.logger.debug(`Soft deleted ${this.entityName.toLowerCase()} with conditions:`, conditions)
    return result
  }

  async restoreSoftDeleteBy(conditions: FindOptionsWhere<T>) {
    const result = await this.repository.restore(conditions)

    if (!result.affected) {
      throw ExceptionFactory.notFound(this.entityName, conditions)
    }

    this.logger.debug(`Restored ${this.entityName.toLowerCase()} with conditions:`, conditions)
    return result
  }

  async exists(conditions: FindOptionsWhere<T>): Promise<boolean> {
    return await this.repository.existsBy(conditions)
  }

  async deleteBy(conditions: FindOptionsWhere<T>) {
    const result = await this.repository.delete(conditions)

    if (!result.affected) {
      throw ExceptionFactory.notFound(this.entityName, conditions)
    }

    this.logger.debug(`Hard deleted ${this.entityName.toLowerCase()} with conditions:`, conditions)
    return result
  }

  async findMany(conditions: FindOptionsWhere<T>, relations: string[] = []): Promise<T[]> {
    return await this.repository.find({
      where: conditions,
      relations,
    })
  }

  async count(conditions: FindOptionsWhere<T> = {}): Promise<number> {
    return await this.repository.count({ where: conditions })
  }

  async findOneOrCreate(
    conditions: FindOptionsWhere<T>,
    createDto: DeepPartial<T>,
  ): Promise<{ entity: T; created: boolean }> {
    let entity = await this.repository.findOneBy(conditions)

    if (entity) {
      return { entity, created: false }
    }

    entity = await this.create(createDto)
    return { entity, created: true }
  }

  async findOneWithRelations(
    conditions: FindOptionsWhere<T>,
    relations: string[] = [],
  ): Promise<T | null> {
    return await this.repository.findOne({
      where: conditions,
      relations,
    })
  }

  async findOneByWithRelations(
    conditions: FindOptionsWhere<T>,
    relations: string[] = [],
  ): Promise<T> {
    const entity = await this.findOneWithRelations(conditions, relations)
    if (!entity) {
      throw ExceptionFactory.notFound(this.entityName, conditions)
    }
    return entity
  }
}

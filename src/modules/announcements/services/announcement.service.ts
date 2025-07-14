import { AbstractService } from '@common/abstract'
import { Pagination } from '@common/dtos'
import { AnnouncementVisibility } from '@common/enums'
import { Injectable, Logger } from '@nestjs/common'
import { FindManyOptions, Like } from 'typeorm'
import { ScheduledProgramRepository } from '../../scheduled-programs/repositories/scheduled-program.repository'
import {
  AnnouncementFilterDto,
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
} from '../dtos'
import { AnnouncementEntity } from '../entities/announcement.entity'
import { AnnouncementRepository } from '../repositories/announcement.repository'

@Injectable()
export class AnnouncementService extends AbstractService<AnnouncementEntity> {
  protected readonly logger = new Logger(AnnouncementService.name)

  constructor(
    private readonly announcementRepository: AnnouncementRepository,
    private readonly scheduledProgramRepository: ScheduledProgramRepository,
  ) {
    super(announcementRepository)
  }

  async createAnnouncement(createDto: CreateAnnouncementDto): Promise<AnnouncementEntity> {
    await this.validateScheduledProgramExists(createDto.scheduled_program_id)
    await this.validateUniqueScheduledProgram(createDto.scheduled_program_id)

    return await this.create({
      ...createDto,
      is_active: createDto.is_active !== undefined ? createDto.is_active : true,
    })
  }

  async updateAnnouncement(
    id: string,
    updateDto: UpdateAnnouncementDto,
  ): Promise<AnnouncementEntity> {
    const announcement = await this.findOneBy({ id })

    Object.assign(announcement, updateDto)
    return await this.announcementRepository.save(announcement)
  }

  async findFilteredAnnouncements(
    filter: AnnouncementFilterDto,
    pagination: Pagination,
  ): Promise<{ totalCount: number; pages: number; items: AnnouncementEntity[] }> {
    const whereClause = this.buildWhereClause(filter)
    return await this.findAllWithPagination(whereClause, ['scheduled_program'], pagination)
  }

  async findAnnouncementsByVisibility(
    visibility: AnnouncementVisibility,
  ): Promise<AnnouncementEntity[]> {
    return await this.findMany({ visibility }, ['scheduled_program'])
  }

  async findActiveAnnouncements(): Promise<AnnouncementEntity[]> {
    return await this.findMany({ is_active: true }, ['scheduled_program'])
  }

  async findPublicActiveAnnouncements(): Promise<AnnouncementEntity[]> {
    return await this.findMany(
      { visibility: AnnouncementVisibility.PUBLIC, is_active: true },
      ['scheduled_program'],
    )
  }

  async findAnnouncementsByScheduledProgram(
    scheduledProgramId: string,
  ): Promise<AnnouncementEntity | null> {
    await this.validateScheduledProgramExists(scheduledProgramId)
    return await this.announcementRepository.findOne({
      where: { scheduled_program_id: scheduledProgramId },
      relations: ['scheduled_program'],
    })
  }

  async deactivateAnnouncement(id: string): Promise<AnnouncementEntity> {
    const announcement = await this.findOneBy({ id })
    announcement.is_active = false
    return await this.announcementRepository.save(announcement)
  }

  async activateAnnouncement(id: string): Promise<AnnouncementEntity> {
    const announcement = await this.findOneBy({ id })
    announcement.is_active = true
    return await this.announcementRepository.save(announcement)
  }

  async findAnnouncementsByTitleSearch(title: string): Promise<AnnouncementEntity[]> {
    return await this.findMany({ title: Like(`%${title}%`) }, ['scheduled_program'])
  }

  async findAnnouncementsByMessageSearch(message: string): Promise<AnnouncementEntity[]> {
    return await this.findMany({ message: Like(`%${message}%`) }, ['scheduled_program'])
  }

  private buildWhereClause(
    filter: AnnouncementFilterDto,
  ): FindManyOptions<AnnouncementEntity>['where'] {
    const baseWhere = filter.toWhereClause()
    const announcementWhere: any = { ...baseWhere }

    if (filter.title_search) {
      announcementWhere.title = Like(`%${filter.title_search}%`)
    }

    if (filter.message_search) {
      announcementWhere.message = Like(`%${filter.message_search}%`)
    }

    if (filter.visibility) {
      announcementWhere.visibility = filter.visibility
    }

    if (filter.is_active !== undefined) {
      announcementWhere.is_active = filter.is_active
    }

    if (filter.scheduled_program_id) {
      announcementWhere.scheduled_program_id = filter.scheduled_program_id
    }

    return announcementWhere
  }

  private async validateScheduledProgramExists(scheduledProgramId: string): Promise<void> {
    const scheduledProgram = await this.scheduledProgramRepository.findOneBy({
      id: scheduledProgramId,
    })
    if (!scheduledProgram) {
      throw new Error(`Scheduled program with ID ${scheduledProgramId} not found`)
    }
  }

  private async validateUniqueScheduledProgram(scheduledProgramId: string): Promise<void> {
    const existingAnnouncement = await this.announcementRepository.findOneBy({
      scheduled_program_id: scheduledProgramId,
    })
    if (existingAnnouncement) {
      throw new Error(
        `An announcement already exists for scheduled program ${scheduledProgramId}`,
      )
    }
  }
} 
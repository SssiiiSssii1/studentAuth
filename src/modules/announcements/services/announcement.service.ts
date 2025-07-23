import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { Like } from 'typeorm'
import { AbstractService } from '../../../common/abstract/abstract.service'
import { Pagination } from '../../../common/dtos/pagination.dto'
import { AnnouncementVisibility } from '../../../common/enums'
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

  async createAnnouncement(
    createDto: CreateAnnouncementDto,
  ): Promise<AnnouncementEntity> {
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
  ): Promise<{
    totalCount: number
    pages: number
    items: AnnouncementEntity[]
  }> {
    const whereClause = filter.toWhereClause()
    return await this.findAllWithPagination(
      whereClause,
      ['scheduled_program'],
      pagination,
    )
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

  async findAnnouncementsByTitleSearch(
    title: string,
  ): Promise<AnnouncementEntity[]> {
    return await this.findMany({ title: Like(`%${title}%`) }, [
      'scheduled_program',
    ])
  }

  async findAnnouncementsByMessageSearch(
    message: string,
  ): Promise<AnnouncementEntity[]> {
    return await this.findMany({ message: Like(`%${message}%`) }, [
      'scheduled_program',
    ])
  }

  private async validateScheduledProgramExists(
    scheduledProgramId: string,
  ): Promise<void> {
    const scheduledProgram = await this.scheduledProgramRepository.findOneBy({
      id: scheduledProgramId,
    })
    if (!scheduledProgram) {
      throw new NotFoundException(
        `Scheduled program with ID ${scheduledProgramId} not found`,
      )
    }
  }

  private async validateUniqueScheduledProgram(
    scheduledProgramId: string,
  ): Promise<void> {
    const existingAnnouncement = await this.announcementRepository.findOneBy({
      scheduled_program_id: scheduledProgramId,
    })
    if (existingAnnouncement) {
      throw new ConflictException(
        `An announcement already exists for scheduled program ${scheduledProgramId}`,
      )
    }
  }
}

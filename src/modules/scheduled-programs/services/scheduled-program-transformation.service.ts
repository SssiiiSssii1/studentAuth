import { Injectable, Logger } from '@nestjs/common'
import { ScheduledProgramDetailDto } from '../dtos'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'
import { ScheduledProgramPricingService } from './scheduled-program-pricing.service'

@Injectable()
export class ScheduledProgramTransformationService {
  private readonly logger = new Logger(ScheduledProgramTransformationService.name)

  constructor(private readonly pricingService: ScheduledProgramPricingService) { }

  /**
   * Transform entity to summary DTO for list views
   */
  transformToSummaryDto(entity: ScheduledProgramEntity): any {
    // const pricingDetails = this.pricingService.calculatePricingDetails(
    //   entity.program?.price ? Number(entity.program.price) : 0,
    //   Number(entity.discount) || 0,
    // )

    // Count session statuses
    // const totalSessions = entity.scheduled_sessions?.length || 0
    // const scheduledCount =
    //   entity.scheduled_sessions?.filter(
    //     s =>
    //       s.status === ScheduledSessionStatus.SCHEDULED ||
    //       s.status === ScheduledSessionStatus.ONGOING ||
    //       s.status === ScheduledSessionStatus.COMPLETED,
    //   ).length || 0
    // const notScheduledCount = totalSessions - scheduledCount

    return {
      id: entity.id,
      start_date: entity.start_date,
      end_date: entity.end_date,
      status: entity.status,
      instructors:
        entity.instructors?.map(instructor => ({
          id: instructor.id,
          name: instructor.name,
        })) || [],
      created_at: entity.created_at,
      updated_at: entity.updated_at,
    }
  }

  /**
   * Transform entity to detail DTO for single view
   */
  transformToDetailDto(entity: ScheduledProgramEntity): ScheduledProgramDetailDto {
    const pricingDetails = this.pricingService.calculatePricingDetails(
      entity.program?.price ? Number(entity.program.price) : 0,
      Number(entity.discount) || 0,
    )

    return {
      id: entity.id,
      start_date: entity.start_date,
      end_date: entity.end_date,
      discount: entity.discount,
      status: entity.status,
      program_id: entity.program?.id || '',
      program_title: entity.program?.title || '',
      program_price: entity.program?.price?.toString() || '0',
      instructors:
        entity.instructors?.map(instructor => ({
          id: instructor.id,
          name: instructor.name,
        })) || [],
      scheduled_sessions:
        entity.scheduled_sessions?.map(scheduledSession => ({
          id: scheduledSession.id,
          scheduled_date: scheduledSession.scheduled_date,
          start_time: scheduledSession.start_time,
          end_time: scheduledSession.end_time,
          status: scheduledSession.status,
          is_selected: scheduledSession.is_selected,
          session_id: scheduledSession.session?.id || '',
          session_number: scheduledSession.session?.session_number || 0,
          session_title: scheduledSession.session?.title || '',
        })) || [],
      original_price: pricingDetails.originalPrice,
      discounted_price: pricingDetails.discountedPrice,
      discount_amount: pricingDetails.discountAmount,
      has_discount: pricingDetails.hasDiscount,
      created_at: entity.created_at,
      updated_at: entity.updated_at,
      deleted_at: entity.deleted_at || null,
    }
  }
}

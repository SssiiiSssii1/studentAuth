import { Injectable, Logger } from '@nestjs/common'
import { ScheduledProgramEntity } from '../entities/scheduled-program.entity'

@Injectable()
export class ScheduledProgramPricingService {
  private readonly logger = new Logger(ScheduledProgramPricingService.name)

  /**
   * Add pricing information to a scheduled program entity
   */
  addPricingInformation(scheduledProgram: ScheduledProgramEntity): ScheduledProgramEntity {
    if (scheduledProgram.program && scheduledProgram.program.price) {
      const originalPrice = Number(scheduledProgram.program.price)
      const discountPercentage = Number(scheduledProgram.discount) || 0

      let discountedPrice = originalPrice
      if (discountPercentage > 0) {
        discountedPrice = originalPrice * (1 - discountPercentage / 100)
      }

      // Add computed pricing fields to the entity
      (scheduledProgram as any).original_price = originalPrice
        ; (scheduledProgram as any).discounted_price = Number(discountedPrice.toFixed(2))
        ; (scheduledProgram as any).discount_amount = Number(
          (originalPrice - discountedPrice).toFixed(2),
        )
        ; (scheduledProgram as any).has_discount = discountPercentage > 0
    }

    return scheduledProgram
  }

  /**
   * Calculate discounted price based on original price and discount percentage
   */
  calculateDiscountedPrice(originalPrice: number, discountPercentage: number): number {
    if (discountPercentage <= 0 || discountPercentage > 100) {
      return originalPrice
    }

    const discountAmount = originalPrice * (discountPercentage / 100)
    return Number((originalPrice - discountAmount).toFixed(2))
  }

  /**
   * Calculate pricing details for a scheduled program
   */
  calculatePricingDetails(originalPrice: number, discountPercentage: number): {
    originalPrice: number
    discountedPrice: number
    discountAmount: number
    hasDiscount: boolean
  } {
    const discountPercent = Number(discountPercentage) || 0
    const price = Number(originalPrice) || 0

    let discountedPrice = price
    let discountAmount = 0

    if (discountPercent > 0 && price > 0) {
      discountedPrice = price * (1 - discountPercent / 100)
      discountAmount = price - discountedPrice
    }

    return {
      originalPrice: price,
      discountedPrice: Number(discountedPrice.toFixed(2)),
      discountAmount: Number(discountAmount.toFixed(2)),
      hasDiscount: discountPercent > 0,
    }
  }
}

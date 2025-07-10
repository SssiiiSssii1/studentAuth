import {
  ApiHeader,
} from '@nestjs/swagger'
import { LanguageHeader } from '../config/keys'


export const LanguageEnum = {
  English: 'en',
  Arabic: 'ar',
  All: 'all',
} as const
export type LanguageType = (typeof LanguageEnum)[keyof typeof LanguageEnum]

export const LanguageValues = Object.values(LanguageEnum)

/**
 * @description Decorator to document the pagination query params with Swagger
 * @returns {MethodDecorator} MethodDecorator - The decorators applied to the method
 * @example
 * @SwaggerDocumentationPaginationQuery()
 * findAll(@Paginate() paginate: Pagination) { ... }
 */


export function LanguageDocument(): MethodDecorator {
  return ApiHeader({
    name: LanguageHeader,
    required: false,
    description: 'Language, used for localization',
    schema: {
      type: 'string',
      enum: Object.values(LanguageEnum),
      default: LanguageEnum.English,
      examples: {
        ...Object.values(LanguageEnum).reduce(
          (acc, lang) => ({
            ...acc,
            [lang]: {
              summary: lang,
              value: lang,
            },
          }),
          {},
        ),
      },
    },
  })
}


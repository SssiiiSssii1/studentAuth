import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { LanguageHeader } from '../config/keys'
import { LanguageType } from './LangSwaggerDoc.docerators'
import { ServerRequest } from '../types/server.type'


/**
 *  @description Get the language from the request headers
 *  @param {LangaugeType} [data='en'] - The default language, must be of type `en` or `ar`
 *  @returns {string} - The language
 */
export const Language = createParamDecorator(
  (defaultLang: LanguageType = 'en', ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<ServerRequest>()
    const lang = request.headers[LanguageHeader] || defaultLang
    if (lang === 'all') return undefined
    return lang
  },
)







import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import type { HttpArgumentsHost } from '@nestjs/common/interfaces'
import { AbstractHttpAdapter } from '@nestjs/core'
import { ExecutionContextToAbstractResponsePipe } from '../pipes/ctx-to-abstract-response.pipe'
import { ServerRequest, ServerResponse } from '../types/server.type'

declare module 'fastify' {
  interface FastifyReply {
    setCookie(name: string, value: string, options?: any): this
    clearCookie(name: string, options?: any): this
  }

  interface FastifyRequest {
    cookies: { [key: string]: string }
  }
}

export type WrapperType<T> = T

export class AbstractResponse {
  httpCtx: HttpArgumentsHost

  constructor(
    private readonly httpAdapter: AbstractHttpAdapter,
    readonly executionContext: ExecutionContext,
  ) {
    this.httpCtx = executionContext.switchToHttp()
  }

  /** Define the HTTP header on the supplied response object. */
  setHeader(name: string, value: string): this {
    this.httpAdapter.setHeader(this.httpCtx.getResponse<ServerResponse>(), name, value)
    return this
  }

  /** Define the HTTP status code on the supplied response object. */
  setStatus(statusCode: number): this {
    this.httpAdapter.status(this.httpCtx.getResponse<ServerResponse>(), statusCode)
    return this
  }

  /** Define the Cookie on the supplied response object. */
  setCookie(name: string, value: string, options: any = {}): this {
    this.httpCtx.getResponse<ServerResponse>().setCookie(name, value, options)
    return this
  }

  /** Clear Cookie from the supplied response object. */
  clearCookie(name: string, options: any = {}): this {
    this.httpCtx.getResponse<ServerResponse>().clearCookie(name, options)
    return this
  }

  /** Get Cookie from the supplied request object. */
  getCookie(name: string): string | undefined {
    return this.httpCtx.getRequest<ServerRequest>().cookies?.[name]
  }
}

const GetExecutionContext = createParamDecorator(
  (_: never, ctx: ExecutionContext): ExecutionContext => ctx,
)

export const GenericResponse = (): ParameterDecorator =>
  GetExecutionContext(ExecutionContextToAbstractResponsePipe)

export type GenericResponse = AbstractResponse

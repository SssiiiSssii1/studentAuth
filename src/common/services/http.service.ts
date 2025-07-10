import { Injectable, Logger } from '@nestjs/common'
import { Agent, RequestInit, Response, fetch } from 'undici'

type HandlerResponse<T> =
  | {
    data: T
    status: number
  }
  | {
    error: unknown
    status: number
  }

@Injectable()
export class HttpService {
  private readonly logger = new Logger(HttpService.name)

  get(url: string, options?: RequestInit) {
    try {
      this.logger.debug(`Sending GET request to ${url}`)
      return fetch(url, {
        ...options,
        method: 'GET',
      })
    } catch (err) {
      this.logger.error(err)
    }
  }

  post(url: string, options: RequestInit, timeout = 20000) {
    try {
      this.logger.debug(`Sending POST request to ${url}`)
      return fetch(url, {
        ...options,
        dispatcher: new Agent({
          keepAliveTimeout: timeout,
          keepAliveMaxTimeout: timeout,
        }),
        method: 'POST',
      })
    } catch (err) {
      this.logger.error(err)
    }
  }

  put(url: string, options: RequestInit) {
    try {
      this.logger.debug(`Sending PUT request to ${url}`)
      return fetch(url, {
        ...options,
        method: 'PUT',
      })
    } catch (err) {
      this.logger.error(err)
    }
  }

  delete(url: string, options?: RequestInit) {
    try {
      this.logger.debug(`Sending DELETE request to ${url}`)
      return fetch(url, {
        ...options,
        method: 'DELETE',
      })
    } catch (err) {
      this.logger.error(err)
    }
  }

  patch(url: string, options: RequestInit) {
    try {
      this.logger.debug(`Sending PATCH request to ${url}`)
      return fetch(url, {
        ...options,
        method: 'PATCH',
      })
    } catch (err) {
      this.logger.error(err)
    }
  }

  async getHandler<T extends object>(
    url: string,
    options?: RequestInit,
  ): Promise<HandlerResponse<T>> {
    const res = await this.get(url, options)
    if (!res) {
      return {
        error: 'No response',
        status: 500,
      }
    }

    // check if its ok
    if (this.isOk(res))
      return {
        data: (await this.toJson(res)) as T,
        status: res.status,
      }
    return {
      error: await this.toJson(res),
      status: res.status,
    }
  }

  async postHandler<T extends object>(
    url: string,
    options: RequestInit,
    timeout = 20000,
  ): Promise<HandlerResponse<T>> {
    const res = await this.post(url, options, timeout)
    if (!res) {
      return {
        error: 'No response',
        status: 500,
      }
    }

    // check if its ok
    if (this.isOk(res))
      return {
        data: (await this.toJson(res)) as T,
        status: res.status,
      }
    return {
      error: await this.toJson(res),
      status: res.status,
    }
  }

  async putHandler<T extends object>(
    url: string,
    options: RequestInit,
  ): Promise<HandlerResponse<T>> {
    const res = await this.put(url, options)
    if (!res) {
      return {
        error: 'No response',
        status: 500,
      }
    }

    // check if its ok
    if (this.isOk(res))
      return {
        data: (await this.toJson(res)) as T,
        status: res.status,
      }
    return {
      error: await this.toJson(res),
      status: res.status,
    }
  }

  async deleteHandler<T extends object>(
    url: string,
    options?: RequestInit,
  ): Promise<HandlerResponse<T>> {
    const res = await this.delete(url, options)
    if (!res) {
      return {
        error: 'No response',
        status: 500,
      }
    }

    // check if its ok
    if (this.isOk(res))
      return {
        data: (await this.toJson(res)) as T,
        status: res.status,
      }
    return {
      error: await this.toJson(res),
      status: res.status,
    }
  }

  async patchHandler<T extends object>(
    url: string,
    options: RequestInit,
  ): Promise<HandlerResponse<T>> {
    const res = await this.patch(url, options)
    if (!res) {
      return {
        error: 'No response',
        status: 500,
      }
    }

    // check if its ok
    if (this.isOk(res))
      return {
        data: (await this.toJson(res)) as T,
        status: res.status,
      }
    return {
      error: await this.toJson(res),
      status: res.status,
    }
  }

  isOk(response: Response) {
    return response.ok
  }

  toJson<T extends Record<string, unknown>>(response: Response): Promise<T> {
    return response.json() as Promise<T>
  }

  toText(response: Response) {
    return response.text()
  }

  toBuffer(response: Response) {
    return response.arrayBuffer()
  }

  toBlob(response: Response) {
    return response.blob()
  }

  toFormData(response: Response) {
    return response.formData()
  }
}

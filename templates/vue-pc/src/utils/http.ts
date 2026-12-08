import type { HttpOptions } from 'xy-http'
import { message } from '@octopus/components/pc'
import { ResponseError } from '@octopus/utils'
import { createHttp } from 'xy-http'
import { HTTP_CODE_IGNORE, URL_API_BASIC } from '@/constants'

const REQUEST_MESSAGE_KEY = 'request_message_key'

const options: HttpOptions = {
  interceptorRequest: (request) => {
    return request
  },
  interceptorResponse: (response) => {
    const { code, message: msg } = response.data
    if (!HTTP_CODE_IGNORE.includes(code)) {
      message.open({
        type: 'error',
        key: REQUEST_MESSAGE_KEY,
        content: msg,
      })
      throw new ResponseError(msg, code)
    }
    return response
  },
  interceptorResponseError: (err: any) => {
    message.open({
      type: 'error',
      key: REQUEST_MESSAGE_KEY,
      content: '请求异常，请稍后再试',
    })
    throw err
  },
}

export const basic = createHttp({
  ...options,
  baseURL: URL_API_BASIC,
})

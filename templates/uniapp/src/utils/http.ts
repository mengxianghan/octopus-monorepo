import type { IHttpOptions } from 'uni-vant-http'
import { ResponseError } from '@octopus/utils'
import { showToast } from '@octopus/utils/uniapp'
import { createHttp } from 'uni-vant-http'
import { HTTP_CODE_IGNORES, URL_API_BASIC } from '@/constants'

const options: IHttpOptions = {
  interceptorRequest: (request) => {
    return request
  },
  interceptorResponse: (response) => {
    // 错误码处理
    if (!HTTP_CODE_IGNORES.includes(response.data.resultStatus)) {
      const errMsg = response.data.message || '系统异常'
      // 延迟显示提示，避免被页面的错误覆盖
      setTimeout(() => {
        showToast({
          title: errMsg,
        })
      }, 200)
      throw new ResponseError(errMsg, response.data.resultStatus)
    }

    return response
  },
}

export const basic = createHttp({
  ...options,
  baseURL: URL_API_BASIC,
})

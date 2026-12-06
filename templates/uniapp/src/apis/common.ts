import { http } from '@/utils'

export const getData = (params: unknown): Promise<unknown> => http.basic.get('/', params)

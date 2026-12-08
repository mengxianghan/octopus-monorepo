/**
 * 微信云开发通道（仅微信小程序）：createCloud 工厂，一个云环境一个 client。
 * 读写边界约定：读取直连 db（client.db / findAll，受集合读权限约束）；
 * 创建/修改/删除一律经 callCloud 走云函数（协议 { action, payload } → { ok, data }），端上不直连写。
 * 云存储不进本包：wx.cloud.uploadFile 等本身就是全局 API，业务直接使用。
 */

export interface CreateCloudOptions {
  /** 云环境 ID */
  env: string
  /** 传给 wx.cloud.init，默认 true */
  traceUser?: boolean
}

export interface CallCloudOptions {
  /** 业务动作名（云函数 service 的 actions 键） */
  action: string
  /** 业务参数（无需传 openid，云侧从上下文取） */
  payload?: Record<string, unknown>
  /** 云函数名，默认 'api' */
  functionName?: string
  /** 调用成功钩子（如同步时间戳写入，由应用侧注入） */
  onSuccess?: () => void
}

export interface WechatCloud {
  /** 本环境 db（懒加载代理，首次访问才创建实例），用法与原生 wx.cloud.database() 一致 */
  readonly db: DB.Database
  /** 指定环境的 db 实例，按 env 缓存（缺省 = 本环境）；需要原始实例或跨环境查询时用 */
  getDB: (env?: string) => DB.Database
  /** 云函数调用：所有写操作与敏感逻辑经此收发，走本环境 */
  callCloud: <T = unknown>(options: CallCloudOptions) => Promise<T>
  /** 直连分页拉全量：filter 为等值条件（{ field: value }），值也可传 db.command 操作符（gte/lt/in 等） */
  findAll: <T>(coll: string, filter?: Record<string, unknown>) => Promise<T[]>
}

/** 客户端单次查询上限与分页步长 */
const PAGE_SIZE = 100

const clients = new Map<string, WechatCloud>()

let initialized = false

/**
 * 创建（或获取）某云环境的 client：同一 env 重复调用返回同一实例。
 * 全局首次调用执行 wx.cloud.init（幂等，微信只允许一个默认环境）；
 * 其他 env 的 client 不重复 init，内部走 database({ env }) / callFunction 直连。
 */
export function createCloud(options: CreateCloudOptions): WechatCloud {
  const cached = clients.get(options.env)
  if (cached)
    return cached

  if (!initialized) {
    wx.cloud.init({ env: options.env, traceUser: options.traceUser ?? true })
    initialized = true
  }

  const dbs = new Map<string, DB.Database>()

  function getDB(env?: string): DB.Database {
    const key = env ?? options.env
    let db = dbs.get(key)
    if (!db) {
      db = env
        ? wx.cloud.database({ env })
        : wx.cloud.database()
      dbs.set(key, db)
    }
    return db
  }

  // 懒加载代理：首次属性访问才创建 db 实例并缓存转发，兼容「import 早于 createCloud」的时序
  const db = new Proxy({} as DB.Database, {
    get(_, prop) {
      const target = getDB() as unknown as Record<PropertyKey, unknown>
      const value = target[prop]
      return typeof value === 'function'
        ? value.bind(target)
        : value
    },
  })

  async function callCloud<T = unknown>({ action, payload = {}, functionName = 'api', onSuccess }: CallCloudOptions): Promise<T> {
    const res = await wx.cloud.callFunction({
      name: functionName,
      data: { action, payload },
    })
    const result = res.result as { ok?: boolean, data?: T, code?: string, message?: string }
    if (!result || result.ok !== true) {
      const err = new Error(result?.message || '网络异常，请稍后重试') as Error & { code?: string }
      // 云侧返回的 code：BIZ = 业务错误（不可重试）；无 code 视为网络类失败（可重试，如弱网补传）
      err.code = result?.code
      throw err
    }
    onSuccess?.()
    return result.data as T
  }

  async function findAll<T>(coll: string, filter: Record<string, unknown> = {}): Promise<T[]> {
    const list: T[] = []
    let skip = 0
    for (;;) {
      const res = await getDB().collection(coll).where(filter).skip(skip).limit(PAGE_SIZE).get()
      list.push(...res.data as T[])
      if (res.data.length < PAGE_SIZE)
        break
      skip += PAGE_SIZE
    }
    return list
  }

  const client: WechatCloud = { db, getDB, callCloud, findAll }
  clients.set(options.env, client)
  return client
}

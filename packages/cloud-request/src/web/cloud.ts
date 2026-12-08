/**
 * CloudBase Web 云开发通道：createCloud 工厂，一个云环境一个 client。
 * init / 匿名登录收进内部（ensureLogin 配置可关，关闭后由消费方显式调 client.ensureLogin()，
 * 未来接自定义登录方式时在 client 上扩展对应 login 方法、复用同一套「Promise 缓存 + 失败清除」机制）。
 * 云存储不进本包：通过 client.app 拿原始实例，参照官方文档自行封装
 * （https://docs.cloudbase.net/api-reference/webv2/storage#api-method）。
 */
import cloudSDK from '@cloudbase/js-sdk'

export type CloudApp = ReturnType<typeof cloudSDK.init>
export type Database = ReturnType<CloudApp['database']>

export interface CloudEnvConfig {
  /** 云环境 ID */
  env: string
  /** 云环境地域 */
  region?: string
  /** 云存储桶名（本包不使用，预留给应用侧 helper，如 path 拼 cloud:// fileID） */
  bucket?: string
  /** 默认 true：createCloud 后自动匿名登录；false 则只初始化，由消费方显式调 client.ensureLogin() */
  ensureLogin?: boolean
}

export interface WebCloud {
  /** 初始化（+ 配置的 ensureLogin 开启时的匿名登录）完成；需显式等待登录态（如路由守卫预热）时用 */
  readonly ready: Promise<void>
  /** 原始 cloudbase app 实例（懒初始化）：存储等其余能力由业务方自行封装 */
  readonly app: CloudApp
  /** db 递归懒代理：链式调用（collection/where/get 等）自动等待就绪后执行，写法与官方 SDK 一致 */
  readonly db: Database
  /** 原始 database 实例（懒缓存）：需要拿到真实 SDK 对象（如传给第三方函数）时用 */
  getDB: () => Database
  /** 匿名登录，Promise 缓存、失败清除允许重试；配置的 ensureLogin: false 时由消费方显式调用 */
  ensureLogin: () => Promise<void>
}

const clients = new Map<string, WebCloud>()

/**
 * 创建（或获取）某云环境的 client：同一 env 重复调用返回同一实例。
 * 数据库/存储直连必须有登录态，v3 SDK 的 auth 返回 { data, error } 不抛异常，需手动检查 error。
 */
export function createCloud(config: CloudEnvConfig): WebCloud {
  const cached = clients.get(config.env)
  if (cached)
    return cached

  let app: CloudApp | null = null
  function getApp(): CloudApp {
    if (!app)
      app = cloudSDK.init({ env: config.env, region: config.region })
    return app
  }

  let db: Database | null = null
  function getDB(): Database {
    if (!db)
      db = getApp().database()
    return db
  }

  let login: Promise<void> | null = null
  function ensureLogin(): Promise<void> {
    if (!login) {
      login = getApp().auth().signInAnonymously().then(({ error }) => {
        if (error)
          throw new Error(`云环境「${config.env}」匿名登录失败（${(error as Error).message || error}），请在云开发控制台「登录授权」中开启匿名登录`)
      })
      login.catch(() => {
        login = null
      })
    }
    return login
  }

  const ready: Promise<void> = config.ensureLogin === false
    ? Promise.resolve()
    : ensureLogin()

  /** db 代理等待的门槛：init（同步）+ 已发起的登录（auto 模式即 ready 本身；手动模式为消费方发起的 ensureLogin） */
  function gate(): Promise<void> {
    return ready.then(() => login ?? undefined)
  }

  /**
   * 递归懒代理：每一步链式调用返回透明代理并记录路径，直到被 await（检测到 then 访问）
   * 才等待 gate() 后从根实例重放整条链；配置的 ensureLogin: false 且从未登录时，
   * 以 SDK 鉴权错误自然失败，不做包内兜底。
   */
  function lazyChain(execute: () => unknown): unknown {
    return new Proxy(() => {}, {
      get(_, prop) {
        if (prop === 'then') {
          return (resolve: (value: unknown) => void, reject: (reason: unknown) => void) => {
            gate().then(execute).then(resolve, reject)
          }
        }
        if (typeof prop === 'symbol')
          return undefined
        return lazyChain(() => (execute() as Record<PropertyKey, unknown>)[prop])
      },
      apply(_, __, args) {
        return lazyChain(() => (execute() as (...callArgs: unknown[]) => unknown)(...args))
      },
    })
  }

  const client: WebCloud = {
    ready,
    get app() {
      return getApp()
    },
    db: lazyChain(() => getDB()) as Database,
    getDB,
    ensureLogin,
  }
  clients.set(config.env, client)
  return client
}

import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { consola } from 'consola'

export type MpPlatform
  = 'mp-weixin'
    | 'mp-alipay'
    | 'mp-baidu'
    | 'mp-toutiao'
    | 'mp-jd'
    | 'mp-kuaishou'
    | 'mp-qq'
    | 'mp-xhs'
    | 'mp-lark'

type BuildTarget = 'dev' | 'build'

interface CliPaths {
  mac: string | null
  win: string | null
}

interface MpPlatformConfig {
  devtoolsName: string
  projectConfigFile: 'project.config.json' | 'mini.project.json' | 'project.swan.json'
  buildCommand: string
  cliPaths: CliPaths
  cliEnv?: string
  open?: (projectDir: string, selectedDir: string) => Promise<void>
}

interface TargetCandidate {
  mode: BuildTarget
  dir: string
  valid: boolean
  mtimeMs: number
}

// cliPaths 仅预留默认路径；是否自动打开由平台 open 适配器决定
export const MP_PLATFORMS: Record<MpPlatform, MpPlatformConfig> = {
  'mp-weixin': {
    devtoolsName: '微信开发者工具',
    projectConfigFile: 'project.config.json',
    buildCommand: 'build:mp-weixin:test',
    cliPaths: {
      mac: '/Applications/wechatwebdevtools.app/Contents/MacOS/cli',
      win: 'C:\\Program Files (x86)\\Tencent\\微信web开发者工具\\cli.bat',
    },
    cliEnv: 'WECHAT_DEVTOOLS_CLI',
    open: openWechat,
  },
  'mp-alipay': {
    devtoolsName: '支付宝小程序开发者工具',
    projectConfigFile: 'mini.project.json',
    buildCommand: 'build:mp-alipay',
    cliPaths: { mac: null, win: null },
  },
  'mp-baidu': {
    devtoolsName: '百度智能小程序开发者工具',
    projectConfigFile: 'project.swan.json',
    buildCommand: 'build:mp-baidu',
    cliPaths: { mac: null, win: null },
  },
  'mp-toutiao': {
    devtoolsName: '抖音开发者工具',
    projectConfigFile: 'project.config.json',
    buildCommand: 'build:mp-toutiao',
    cliPaths: { mac: null, win: null },
  },
  'mp-jd': {
    devtoolsName: '京东小程序开发者工具',
    projectConfigFile: 'project.config.json',
    buildCommand: 'build:mp-jd',
    cliPaths: { mac: null, win: null },
  },
  'mp-kuaishou': {
    devtoolsName: '快手小程序开发者工具',
    projectConfigFile: 'project.config.json',
    buildCommand: 'build:mp-kuaishou',
    cliPaths: { mac: null, win: null },
  },
  'mp-qq': {
    devtoolsName: 'QQ 小程序开发者工具',
    projectConfigFile: 'project.config.json',
    buildCommand: 'build:mp-qq',
    cliPaths: { mac: null, win: null },
  },
  'mp-xhs': {
    devtoolsName: '小红书开发者工具',
    projectConfigFile: 'project.config.json',
    buildCommand: 'build:mp-xhs',
    cliPaths: { mac: null, win: null },
  },
  'mp-lark': {
    devtoolsName: '飞书开发者工具',
    projectConfigFile: 'project.config.json',
    buildCommand: 'build:mp-lark',
    cliPaths: { mac: null, win: null },
  },
}

function inspectTarget(platform: MpPlatform, config: MpPlatformConfig, projectDir: string, mode: BuildTarget): TargetCandidate {
  const dir = path.join(projectDir, 'dist', mode, platform)
  const configPath = path.join(dir, config.projectConfigFile)
  const appJsonPath = path.join(dir, 'app.json')
  const valid = fs.existsSync(configPath) && fs.existsSync(appJsonPath)

  return {
    mode,
    dir,
    valid,
    mtimeMs: valid ? fs.statSync(appJsonPath).mtimeMs : 0,
  }
}

function selectTarget(platform: MpPlatform, config: MpPlatformConfig, projectDir: string, target?: string): TargetCandidate {
  if (target && target !== 'dev' && target !== 'build')
    throw new Error(`用法：pnpm app <项目> open:${platform} [dev|build]`)

  const candidates = [inspectTarget(platform, config, projectDir, 'dev'), inspectTarget(platform, config, projectDir, 'build')]
  if (target) {
    const selected = candidates.find(item => item.mode === target)!
    if (!selected.valid) {
      const command = target === 'dev' ? `dev:${platform}` : config.buildCommand
      throw new Error(`未找到有效的 dist/${target}/${platform} 产物（需包含 ${config.projectConfigFile} 与 app.json），请先在该项目执行 pnpm ${command}`)
    }
    return selected
  }

  const validTargets = candidates.filter(item => item.valid)
  if (!validTargets.length)
    throw new Error(`未找到有效的 ${platform} 产物，请先在该项目执行 pnpm dev:${platform} 或 pnpm ${config.buildCommand}`)

  return validTargets.sort((a, b) => b.mtimeMs - a.mtimeMs)[0]
}

function getConfiguredCliPath(config: MpPlatformConfig): string | null {
  const customCli = config.cliEnv ? process.env[config.cliEnv]?.trim() : undefined
  if (customCli) {
    if (!fs.existsSync(customCli))
      throw new Error(`${config.cliEnv} 指定的路径不存在：${customCli}`)
    return customCli
  }

  const configuredCli = process.platform === 'darwin'
    ? config.cliPaths.mac
    : process.platform === 'win32' ? config.cliPaths.win : null

  return configuredCli?.trim() || null
}

function getWechatFallbackCliPaths(): string[] {
  if (process.platform === 'darwin')
    return [path.join(os.homedir(), 'Applications/wechatwebdevtools.app/Contents/MacOS/cli')]

  if (process.platform === 'win32') {
    const relativeCliPath = path.join('Tencent', '微信web开发者工具', 'cli.bat')
    return [
      path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', relativeCliPath),
      path.join(process.env.ProgramFiles || 'C:\\Program Files', relativeCliPath),
    ]
  }

  return []
}

function resolveWechatCli(): string {
  const config = MP_PLATFORMS['mp-weixin']
  const configuredCli = getConfiguredCliPath(config)
  const defaults = [
    ...(configuredCli ? [configuredCli] : []),
    ...getWechatFallbackCliPaths(),
  ]
  const cli = defaults.find(item => fs.existsSync(item))

  if (!cli)
    throw new Error(`未找到微信开发者工具 CLI（当前平台：${process.platform}）。请确认工具已安装，修改脚本顶部 MP_PLATFORMS['mp-weixin'].cliPaths 的 mac/win 配置，或通过 WECHAT_DEVTOOLS_CLI 指定 cli / cli.bat 完整路径`)

  return cli
}

function runWechatCli(cli: string, projectDir: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cli, ['open', '--project', projectDir], {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })

    child.on('error', (error) => {
      reject(new Error(`启动微信开发者工具 CLI 失败：${error.message}`))
    })
    child.on('exit', (code) => {
      if (code === 0) {
        resolve()
        return
      }
      reject(new Error('打开失败：请确认微信开发者工具已登录，并在「设置 → 安全设置」中开启「服务端口」'))
    })
  })
}

async function openWechat(projectDir: string, selectedDir: string): Promise<void> {
  const cli = resolveWechatCli()
  const relativeDir = path.relative(projectDir, selectedDir)

  consola.start(`正在用微信开发者工具打开 ${relativeDir}…`)
  await runWechatCli(cli, selectedDir)
  consola.success(`已打开 ${relativeDir}`)
}

export async function openMp(platform: MpPlatform, projectDir: string, target?: string): Promise<void> {
  const config = MP_PLATFORMS[platform]
  if (!config)
    throw new Error(`暂不支持小程序平台：${platform}`)

  const selected = selectTarget(platform, config, projectDir, target)
  const relativeDir = path.relative(projectDir, selected.dir)

  if (config.open) {
    await config.open(projectDir, selected.dir)
    return
  }

  const configuredCli = getConfiguredCliPath(config)
  consola.success(`已找到有效的${config.devtoolsName}产物：${relativeDir}`)
  if (configuredCli)
    consola.info(`已配置开发者工具 CLI：${configuredCli}`)
  consola.info(`${platform} 暂未接入自动打开，请手动打开${config.devtoolsName}，导入项目目录：${selected.dir}`)
}

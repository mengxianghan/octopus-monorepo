import { spawn } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import { consola } from 'consola'
import fse from 'fs-extra'
import { resolveProject } from './utils'

/**
 * 应用命令转发：把 `turbo run <任务> --filter=<包名>` 简化为按目录名的短命令。
 *
 * 用法：
 *   pnpm app <项目> dev            启动开发（uniapp 项目自动映射 dev:h5）
 *   pnpm app <项目> build [环境]   构建（环境默认 test，映射 build:<环境>）
 *   pnpm app <项目> <任务>         透传目标项目 package.json 中的任意任务（type-check / test / gen:xxx 等）
 *
 * 项目名省略时交互选择；命令省略时从目标项目的 scripts 中交互选择。
 *
 * 扩展参数（通用机制，与具体项目无关）：
 *   --after-build <命令>   构建任务（build:<env>）成功后执行指定命令，
 *                          命令中支持 {project} / {env} / {task} 占位符；
 *                          无构建步骤的应用（无 build 类任务）执行 build 命令时直接执行该命令
 *   如 zhixue 借此在构建后打部署 ZIP 包：
 *   esno scripts/run-app.ts --after-build "esno scripts/build.ts {project} {env}"
 */

/** 从参数列表中提取 --after-build 标志及其命令值（可出现在任意位置），剩余参数原样返回 */
function extractAfterBuild(argv: string[]): { afterBuild?: string, args: string[] } {
  const args = [...argv]
  const index = args.indexOf('--after-build')
  if (index === -1)
    return { args }
  const [command] = args.splice(index + 1, 1)
  args.splice(index, 1)
  return { afterBuild: command, args }
}

/** 把简写命令解析为目标项目实际存在的任务名 */
function resolveTask(command: string, env: string | undefined, scripts: Record<string, string>): string | undefined {
  let candidates: string[]
  if (command === 'dev') {
    candidates = ['dev:h5', 'dev']
  }
  else if (command === 'build') {
    const mode = env || 'test'
    candidates = [`build:${mode}`, `build:mp-weixin:${mode}`]
    if (!env)
      candidates.push('build')
  }
  else {
    candidates = [command, `${command}:mp-weixin`]
  }
  return candidates.find(name => name in scripts)
}

/** 执行 --after-build 扩展命令：{project} / {env} / {task} 占位符替换后走 shell */
function runAfterBuild(afterBuild: string, project: string, env: string, task: string): void {
  const command = afterBuild
    .replaceAll('{project}', project)
    .replaceAll('{env}', env)
    .replaceAll('{task}', task)
  consola.info(command)
  const child = spawn(command, {
    stdio: 'inherit',
    shell: true,
  })
  child.on('error', (error) => {
    consola.error(`启动扩展命令失败：${error.message}`)
    process.exitCode = 1
  })
  child.on('exit', (code, signal) => {
    process.exitCode = code ?? (signal ? 128 + (signal === 'SIGINT' ? 2 : 15) : 1)
  })
}

async function main() {
  const { afterBuild, args: argv } = extractAfterBuild(process.argv.slice(2))
  const resolved = await resolveProject(argv)
  if (!resolved)
    return
  const { project, args } = resolved

  const pkg = fse.readJsonSync(path.join(project.dir, 'package.json'))
  const scripts: Record<string, string> = pkg.scripts ?? {}

  let [command, env] = args
  if (!command) {
    command = await consola.prompt(`选择要在 ${project.name} 执行的任务：`, {
      type: 'select',
      options: Object.keys(scripts),
    })
    if (!command)
      return
  }

  const task = resolveTask(command, env, scripts)
  if (!task) {
    // 无构建步骤的应用：build 命令直接执行扩展命令（如直接打 src 包）
    if (command === 'build' && afterBuild) {
      runAfterBuild(afterBuild, project.name, env || 'test', 'build')
      return
    }
    consola.error(`项目 ${project.name} 没有可匹配「${command}」的任务，可用 scripts：\n  ${Object.keys(scripts).join('\n  ')}`)
    process.exitCode = 1
    return
  }

  // turbo.json 中编排过的任务走 turbo（缓存 / 拓扑依赖），其余任务直接 pnpm --filter 执行
  const rootDir = path.resolve(import.meta.dirname, '..')
  const turboTasks: Record<string, unknown> = fse.readJsonSync(path.join(rootDir, 'turbo.json')).tasks ?? {}
  const runner = task in turboTasks
    ? ['exec', 'turbo', 'run', task, `--filter=${pkg.name}`]
    : ['--filter', pkg.name, 'run', task]

  consola.info(`pnpm ${runner.join(' ')}`)
  const child = spawn('pnpm', runner, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  child.on('error', (error) => {
    consola.error(`启动子进程失败：${error.message}`)
    process.exitCode = 1
  })
  child.on('exit', (code, signal) => {
    // 信号退出（如 Ctrl+C 中断 dev）时 code 为 null，按 130（SIGINT 惯例）处理
    const exitCode = code ?? (signal ? 128 + (signal === 'SIGINT' ? 2 : 15) : 1)
    process.exitCode = exitCode
    if (exitCode !== 0 || !afterBuild)
      return
    // --after-build：仅构建类任务（build:<env>）成功后执行
    const buildEnv = task.match(/^build:(.+)$/)?.[1]
    if (!buildEnv)
      return
    runAfterBuild(afterBuild, project.name, buildEnv, task)
  })
}

main()

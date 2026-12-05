import path from 'node:path'
import { consola } from 'consola'
import fse from 'fs-extra'

/**
 * 脚手架共享工具：项目发现与目标项目解析
 * 项目类型自动识别：依赖中含 @dcloudio/uni-* 视为 uniapp 模板，否则为 vue 模板
 */

const ROOT_DIR = path.resolve(import.meta.dirname, '..')
const PROJECT_GROUPS = ['templates', 'apps']

export type ProjectFlavor = 'vue' | 'uniapp'

export interface ProjectInfo {
  /** 目录名，如 vue-mobile */
  name: string
  /** 项目绝对路径 */
  dir: string
  flavor: ProjectFlavor
}

export function listProjects(): ProjectInfo[] {
  const projects: ProjectInfo[] = []
  for (const group of PROJECT_GROUPS) {
    const groupDir = path.join(ROOT_DIR, group)
    if (!fse.existsSync(groupDir))
      continue
    for (const entry of fse.readdirSync(groupDir)) {
      const dir = path.join(groupDir, entry)
      const pkgPath = path.join(dir, 'package.json')
      if (!fse.statSync(dir).isDirectory() || !fse.existsSync(pkgPath))
        continue
      const pkg = fse.readJsonSync(pkgPath)
      const deps = { ...pkg.dependencies, ...pkg.devDependencies }
      projects.push({
        name: entry,
        dir,
        flavor: Object.keys(deps).some(name => name.startsWith('@dcloudio/uni-')) ? 'uniapp' : 'vue',
      })
    }
  }
  return projects
}

/**
 * 从命令行参数中解析目标项目：
 * - 第一个参数是已知项目名时作为项目名，其余参数原样返回
 * - 否则全部参数视为业务参数（兼容 pnpm create:xxx <name>），交互选择项目
 * 返回 undefined 表示解析失败（已打印错误）
 */
export async function resolveProject(argv: string[]): Promise<{ project: ProjectInfo, args: string[] } | undefined> {
  const projects = listProjects()
  if (!projects.length) {
    consola.error('未在 templates/ 或 apps/ 下找到可用项目')
    return undefined
  }

  let projectName: string | undefined
  let args = argv

  if (argv[0] && projects.some(p => p.name === argv[0])) {
    projectName = argv[0]
    args = argv.slice(1)
  }

  if (!projectName) {
    projectName = await consola.prompt('请选择目标项目：', {
      type: 'select',
      options: projects.map(p => ({ label: `${p.name}（${p.flavor}）`, value: p.name })),
    })
  }

  const project = projects.find(p => p.name === projectName)
  if (!project) {
    consola.error(`未找到项目 ${projectName}`)
    return undefined
  }

  return { project, args }
}

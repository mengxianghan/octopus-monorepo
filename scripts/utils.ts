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
  /** 交互选择时的展示文案（缺省为 `name（flavor）`） */
  hint?: string
}

/** 共享组件包的端目录（pc/mobile 为 vue 组件，uniapp 为小程序组件） */
export type SharedComponentScope = 'pc' | 'mobile' | 'uniapp'

export const SHARED_COMPONENT_SCOPES: SharedComponentScope[] = ['pc', 'mobile', 'uniapp']

/** 共享组件包（create:component 专用伪项目；flavor 为占位，实际由端目录决定） */
export const SHARED_COMPONENTS_PROJECT: ProjectInfo = {
  name: 'components',
  dir: path.join(ROOT_DIR, 'packages/components'),
  flavor: 'vue',
  hint: 'components（共享组件包，组件名需以端目录开头：<pc|mobile|uniapp>/<name>）',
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
export async function resolveProject(argv: string[], options: { extraProjects?: ProjectInfo[] } = {}): Promise<{ project: ProjectInfo, args: string[] } | undefined> {
  const projects = [...listProjects(), ...(options.extraProjects ?? [])]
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
      options: projects.map(p => ({ label: p.hint ?? `${p.name}（${p.flavor}）`, value: p.name })),
    })
  }

  const project = projects.find(p => p.name === projectName)
  if (!project) {
    consola.error(`未找到项目 ${projectName}`)
    return undefined
  }

  return { project, args }
}

/**
 * 目标已存在时交互确认是否覆盖（创建类脚手架共用）：
 * - 不存在：直接返回 true
 * - 存在：询问是否覆盖；确认时若为目录则先清空（保留 node_modules，避免共享包覆盖后 workspace 链接失效），
 *   取消时打印提示并返回 false
 */
export async function confirmOverwrite(relPath: string, targetPath: string, options: { dir?: boolean } = {}): Promise<boolean> {
  if (!fse.existsSync(targetPath))
    return true

  const overwrite = await consola.prompt(`${relPath} 已存在，是否覆盖？`, {
    type: 'confirm',
    initial: false,
  })
  if (!overwrite) {
    consola.info('已取消创建')
    return false
  }
  if (options.dir) {
    for (const entry of fse.readdirSync(targetPath)) {
      if (entry === 'node_modules')
        continue
      fse.removeSync(path.join(targetPath, entry))
    }
  }
  return true
}

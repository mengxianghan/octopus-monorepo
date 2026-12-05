import path from 'node:path'
import process from 'node:process'
import { consola } from 'consola'
import fse from 'fs-extra'
import { listProjects } from './utils'

/**
 * 项目脚手架（根目录执行）：
 *   pnpm create:project <template> <name>
 *   - template：templates/ 下的模板目录名（如 uniapp、vue-mobile、vue-pc），缺省时交互选择
 *   - name：新项目名（kebab-case），从模板拷贝到 apps/<name> 并改写 package.json 的 name
 */

const ROOT_DIR = path.resolve(import.meta.dirname, '..')
const TEMPLATES_DIR = path.join(ROOT_DIR, 'templates')
const APPS_DIR = path.join(ROOT_DIR, 'apps')

// 拷贝时排除的产物目录与文件（按相对路径的每一段匹配）
const EXCLUDE_NAMES = ['node_modules', 'dist', '.turbo', '.tmp', 'unpackage', '.DS_Store']
const EXCLUDE_PATTERNS = [/^private\..*\.key$/, /\.log$/]

function isExcluded(templateDir: string, source: string) {
  const rel = path.relative(templateDir, source)
  if (!rel)
    return false
  return rel.split(path.sep).some(seg =>
    EXCLUDE_NAMES.includes(seg) || EXCLUDE_PATTERNS.some(re => re.test(seg)),
  )
}

async function execute() {
  const args = process.argv.slice(2)

  const templates = listProjects().filter(p => path.dirname(p.dir) === TEMPLATES_DIR)
  if (!templates.length) {
    consola.error('未在 templates/ 下找到可用模板')
    return
  }

  if (args[0] && !templates.some(t => t.name === args[0])) {
    consola.error(`模板 ${args[0]} 不存在，可选：${templates.map(t => t.name).join('、')}`)
    return
  }

  const templateName = args[0] || await consola.prompt('请选择模板：', {
    type: 'select',
    options: templates.map(t => ({ label: `${t.name}（${t.flavor}）`, value: t.name })),
  })

  const name = args[1] || await consola.prompt('请输入项目名称：', {
    placeholder: '小写字母开头，多个单词用短横线连接',
  })

  if (!/^[a-z][a-z0-9-]*$/.test(name)) {
    consola.error('项目名需为小写 kebab-case（小写字母开头，仅含小写字母、数字、短横线）')
    return
  }

  const targetDir = path.join(APPS_DIR, name)
  if (fse.existsSync(targetDir)) {
    consola.error(`apps/${name} 已存在`)
    return
  }

  const templateDir = path.join(TEMPLATES_DIR, templateName)

  consola.start(`正在从 templates/${templateName} 创建 apps/${name}`)

  await fse.copy(templateDir, targetDir, {
    filter: src => !isExcluded(templateDir, src),
  })

  const pkgPath = path.join(targetDir, 'package.json')
  const pkg = fse.readJsonSync(pkgPath)
  pkg.name = `@octopus/${name}`
  fse.writeJsonSync(pkgPath, pkg, { spaces: 2 })

  const flavor = templates.find(t => t.name === templateName)!.flavor
  const devCommands = flavor === 'uniapp'
    ? [`pnpm --filter @octopus/${name} dev:h5`, `pnpm --filter @octopus/${name} dev:mp-weixin`]
    : [`pnpm --filter @octopus/${name} dev`]

  consola.success(`创建完成 apps/${name}`)
  consola.info(`下一步：\n  pnpm install\n  ${devCommands.join('\n  ')}`)
}

execute()

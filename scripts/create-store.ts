import { execSync } from 'node:child_process'
import process from 'node:process'
import { consola } from 'consola'
import fse from 'fs-extra'
import { camelCase, upperFirst } from 'lodash-es'
import { confirmOverwrite, resolveProject } from './utils'

/**
 * Store 脚手架（根目录执行）：
 *   pnpm create:store <project> <path> [name]
 *   - project：templates/ 或 apps/ 下的项目目录名，缺省时交互选择
 *   - path：store 文件路径，相对 src/（pages/login → src/pages/login.ts）
 *   - name：store 名（可选），缺省取路径末段；文件名为通用名时显式指定，
 *     如 pnpm create:store demo pages/login user → src/pages/login.ts（useUserStore / id 'user'）
 */

async function execute() {
  const resolved = await resolveProject(process.argv.slice(2))
  if (!resolved)
    return
  const { project, args } = resolved

  const input = args[0] || await consola.prompt('请输入 store 路径（相对 src/）：', {
    placeholder: '如 store/user、pages/login',
  })

  if (!input) {
    consola.error('请提供 store 路径')
    return
  }

  // 路径始终决定落盘位置；store 名缺省取路径末段，第二参数可显式覆盖
  const path = input.replace(/\.ts$/, '')
  const relPath = `src/${path}.ts`
  const name = args[1] || path.split('/').pop()!

  const filePath = `${project.dir}/${relPath}`
  const camelCaseName = camelCase(name)
  const upperCamelCaseName = upperFirst(camelCaseName)

  if (!await confirmOverwrite(relPath, filePath))
    return

  fse.ensureFileSync(filePath)

  fse.outputFileSync(
    filePath,
    `import { defineStore } from 'pinia'

export const use${upperCamelCaseName}Store = defineStore('${camelCaseName}', () => {
  return {}
})
`,
    'utf8',
  )

  consola.start(`正在创建 ${project.name}/${relPath}`)

  execSync(`pnpm exec eslint "${relPath}" --fix`, { cwd: project.dir, stdio: 'inherit' })

  consola.success(`创建完成 ${project.name}/${relPath}`)
}

execute()

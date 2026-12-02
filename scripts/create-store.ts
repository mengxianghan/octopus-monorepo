import { execSync } from 'node:child_process'
import process from 'node:process'
import { consola } from 'consola'
import fse from 'fs-extra'
import { camelCase, upperFirst } from 'lodash-es'
import { resolveProject } from './utils'

/**
 * Store 脚手架（根目录执行）：
 *   pnpm create:store <project> <name>
 *   - project：templates/ 或 apps/ 下的项目目录名，缺省时交互选择
 *   - name：store 名，支持子路径（如 module/foo → src/store/module/foo.ts）
 */

async function execute() {
  const resolved = await resolveProject(process.argv.slice(2))
  if (!resolved)
    return
  const { project, args } = resolved

  const filename = args[0] || await consola.prompt('请输入名称：', {
    placeholder: '建议使用小写，多个单词用短横线连接',
  })

  if (!filename) {
    consola.error('请提供名称')
    return
  }

  const relPath = `src/store/${filename}.ts`
  const filePath = `${project.dir}/${relPath}`
  const name = filename.split('/').pop()!
  const camelCaseName = camelCase(name)
  const upperCamelCaseName = upperFirst(camelCaseName)

  if (fse.existsSync(filePath)) {
    consola.error(`${relPath} 已存在`)
    return
  }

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

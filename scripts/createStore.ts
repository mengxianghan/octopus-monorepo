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
 *   - name：store 名（camelCase，短横线输入自动转换），支持子路径（如 module/userCard → src/store/module/userCard.ts）
 */

async function execute() {
  const resolved = await resolveProject(process.argv.slice(2))
  if (!resolved)
    return
  const { project, args } = resolved

  const filename = args[0] || await consola.prompt('请输入名称：', {
    placeholder: '小驼峰命名，如 userCard（短横线输入会自动转驼峰）',
  })

  if (!filename) {
    consola.error('请提供名称')
    return
  }

  // ts 文件名统一 camelCase：目录段保持原样，仅转换最后一段
  const segments = filename.split('/')
  const camelCaseName = camelCase(segments.pop()!)
  const upperCamelCaseName = upperFirst(camelCaseName)
  const relPath = `src/store/${[...segments, camelCaseName].join('/')}.ts`
  const filePath = `${project.dir}/${relPath}`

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

import { execSync } from 'node:child_process'
import process from 'node:process'
import { consola } from 'consola'
import fse from 'fs-extra'
import { resolveProject } from './utils'

/**
 * 页面脚手架（根目录执行）：
 *   pnpm create:page <project> <name>
 *   - project：templates/ 或 apps/ 下的项目目录名，缺省时交互选择
 *   - name：页面路径，支持子路径；传 .vue 后缀时生成单文件，否则生成 <name>/index.vue
 * 模板差异：uniapp 根节点为 <view>，vue 为 <div>
 */

async function execute() {
  const resolved = await resolveProject(process.argv.slice(2))
  if (!resolved)
    return
  const { project, args } = resolved

  const filename = args[0] || await consola.prompt('请输入页面名称：', {
    placeholder: '建议使用小写，多个单词用短横线连接',
  })

  if (!filename) {
    consola.error('请提供页面名称')
    return
  }

  const relPath = filename.endsWith('.vue') ? `src/${filename}` : `src/${filename}/index.vue`
  const filePath = `${project.dir}/${relPath}`

  if (fse.existsSync(filePath)) {
    consola.error(`${relPath} 已存在`)
    return
  }

  fse.ensureFileSync(filePath)

  const rootTag = project.flavor === 'uniapp' ? 'view' : 'div'

  fse.outputFileSync(
    filePath,
    `<script setup lang="ts">
</script>

<template>
  <${rootTag}>${filename}</${rootTag}>
</template>

<style scoped lang="scss">

</style>
`,
    'utf8',
  )

  consola.start(`正在创建 ${project.name}/${relPath}`)

  execSync(`pnpm exec eslint "${relPath}" --fix`, { cwd: project.dir, stdio: 'inherit' })

  consola.success(`创建完成 ${project.name}/${relPath}`)
}

execute()

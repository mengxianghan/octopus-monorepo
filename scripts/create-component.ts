import { execSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import { consola } from 'consola'
import fse from 'fs-extra'
import { camelCase, kebabCase, upperFirst } from 'lodash-es'
import { resolveProject } from './utils'

/**
 * 组件脚手架（根目录执行）：
 *   pnpm create:component <project> <name>
 *   - project：templates/ 或 apps/ 下的项目目录名（如 uniapp、vue-mobile、vue-pc），缺省时交互选择
 *   - name：组件名，支持子路径（如 subpackages/user/pages/info/components/pay-panel）
 * 模板差异（项目类型自动识别，见 scripts/utils.ts）：
 *   - uniapp：common.ts（含 ClassNames/StyleNames）+ .vue（virtualHost、<view> 根节点）
 *   - vue：index.ts 桶文件 + common.ts + .vue（<div> 根节点）
 */

interface NameInfo {
  kebab: string
  camel: string
  upperCamel: string
}

async function execute() {
  const resolved = await resolveProject(process.argv.slice(2))
  if (!resolved)
    return
  const { project, args } = resolved

  const filename = args[0] || await consola.prompt('请输入组件名称：', {
    placeholder: '建议使用小写，多个单词用短横线连接',
  })

  if (!filename) {
    consola.error('请提供组件名称')
    return
  }

  const arr = filename.split('/')
  // 获取最后一段作为组件名
  const name = arr.pop()!
  const names: NameInfo = {
    kebab: kebabCase(name),
    camel: camelCase(name),
    upperCamel: upperFirst(camelCase(name)),
  }
  // 组件路径，组件都创建在项目 src 下（带子路径时按子路径落盘）
  const relDir = `src/${arr.join('/')}/${names.kebab}`.replace(/\/{2,}/g, '/')
  const dirPath = path.join(project.dir, relDir)

  if (fse.existsSync(dirPath)) {
    consola.error(`${relDir} 已存在`)
    return
  }

  fse.ensureDirSync(dirPath)

  if (project.flavor === 'uniapp') {
    renderUniapp(dirPath, names)
  }
  else {
    renderVue(dirPath, names)
  }

  consola.start(`正在创建 ${project.name}/${relDir}`)

  execSync(`pnpm exec eslint "${relDir}" --fix`, { cwd: project.dir, stdio: 'inherit' })

  consola.success(`创建完成 ${project.name}/${relDir}`)
}

function renderUniapp(dirPath: string, { kebab, camel, upperCamel }: NameInfo) {
  // common.ts
  fse.outputFileSync(
    `${dirPath}/common.ts`,
    `import type { CSSProperties, InjectionKey } from 'vue'
export type ${upperCamel}Instance = InstanceType<typeof import('./${kebab}.vue')['default']>

export type ${upperCamel}ClassNames = 'root'

export type ${upperCamel}StyleNames = 'root'

export interface ${upperCamel}Props {
  classes?: Partial<Record<${upperCamel}ClassNames, string>>
  styles?: Partial<Record<${upperCamel}StyleNames, CSSProperties>>
}

export const default${upperCamel}Props = {}

export interface ${upperCamel}Slots {
  default: () => void
}

export interface ${upperCamel}Emits {
  (event: 'change'): void
}

export interface ${upperCamel}Context {}

export const ${camel}ContextKey = Symbol('${kebab}') as InjectionKey<${upperCamel}Context>
`,
    'utf8',
  )

  // component.vue
  fse.outputFileSync(
    `${dirPath}/${kebab}.vue`,
    `<script setup lang="ts">
import type { ${upperCamel}Props, ${upperCamel}Slots, ${upperCamel}Emits, ${upperCamel}Context } from './common'
import { default${upperCamel}Props, ${camel}ContextKey } from './common'
import { cn } from '@octopus/utils/uniapp'
import { reactive, provide } from 'vue'

defineOptions({
  name: '${upperCamel}',
  options: {
    virtualHost: true
  }
})

withDefaults(
  defineProps<${upperCamel}Props>(),
  default${upperCamel}Props,
)

defineSlots<${upperCamel}Slots>()

defineEmits<${upperCamel}Emits>()

provide<${upperCamel}Context>(
  ${camel}ContextKey,
  reactive({})
)
</script>

<template>
  <view
    :class="cn(classes?.root)"
    :style="styles?.root"
  >
    <slot></slot>
  </view>
</template>

<style scoped lang="scss">

</style>
`,
    'utf8',
  )
}

function renderVue(dirPath: string, { kebab, camel, upperCamel }: NameInfo) {
  // index.ts
  fse.outputFileSync(
    `${dirPath}/index.ts`,
    `export { default as ${upperCamel} } from './${kebab}.vue'
export * from './common'
`,
    'utf8',
  )

  // common.ts
  fse.outputFileSync(
    `${dirPath}/common.ts`,
    `import type { InjectionKey } from 'vue'
export type ${upperCamel}Instance = InstanceType<typeof import('./${kebab}.vue')['default']>

export interface ${upperCamel}Props {}

export const default${upperCamel}Props = {}

export interface ${upperCamel}Slots {
  default: () => void
}

export interface ${upperCamel}Emits {
  (event: 'change'): void
}

export interface ${upperCamel}Context {}

export const ${camel}ContextKey = Symbol('${kebab}') as InjectionKey<${upperCamel}Context>
`,
    'utf8',
  )

  // component.vue
  fse.outputFileSync(
    `${dirPath}/${kebab}.vue`,
    `<script setup lang="ts">
import type { ${upperCamel}Props, ${upperCamel}Slots, ${upperCamel}Emits, ${upperCamel}Context } from './common'
import { default${upperCamel}Props, ${camel}ContextKey } from './common'
import { reactive, provide } from 'vue'

defineOptions({
  name: '${upperCamel}',
})

withDefaults(
  defineProps<${upperCamel}Props>(),
  default${upperCamel}Props,
)

defineSlots<${upperCamel}Slots>()

defineEmits<${upperCamel}Emits>()

provide<${upperCamel}Context>(
  ${camel}ContextKey,
  reactive({})
)
</script>

<template>
  <div>
    <slot></slot>
  </div>
</template>

<style scoped lang="scss">

</style>
`,
    'utf8',
  )
}

execute()

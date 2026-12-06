import type { SharedComponentScope } from './utils'
import { execSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import { consola } from 'consola'
import fse from 'fs-extra'
import { camelCase, kebabCase, upperFirst } from 'lodash-es'
import { confirmOverwrite, resolveProject, SHARED_COMPONENT_SCOPES, SHARED_COMPONENTS_PROJECT } from './utils'

/**
 * 组件脚手架（根目录执行）：
 *   pnpm create:component <project> <name> [--functional | --no-functional]
 *   - project：templates/ 或 apps/ 下的项目目录名（如 uniapp、vue-mobile、vue-pc），缺省时交互选择；
 *     传 components 时创建共享包组件，name 需以端目录开头（如 components pc/user-card → packages/components/src/pc/user-card/），
 *     端目录决定组件类型（pc/mobile → vue，uniapp → 小程序），生成后自动登记端桶文件 src/<端>/index.ts
 *   - name：组件名，支持子路径（如 subpackages/user/pages/info/components/pay-panel）
 *   - --functional / -f：vue 组件生成函数式 API（functional.ts + 静态方法挂载）；--no-functional：不生成；缺省时交互询问
 * 模板差异（项目类型自动识别，见 scripts/utils.ts）：
 *   - uniapp：两文件 common.ts + .vue（virtualHost、<view> 根节点）
 *   - vue：三文件 index.ts + common.ts + .vue（<div> 根节点），选择函数式时追加 functional.ts（index.ts 改为 Object.assign 挂静态）
 *   两分支的 common.ts 均含 ClassNames/StyleNames 与 classes/styles 语义化 props
 */

interface NameInfo {
  kebab: string
  camel: string
  upperCamel: string
}

async function execute() {
  const resolved = await resolveProject(process.argv.slice(2), { extraProjects: [SHARED_COMPONENTS_PROJECT] })
  if (!resolved)
    return
  const { project, args } = resolved

  // 选项标志（--functional/-f、--no-functional）与位置参数分离
  const positionArgs = args.filter(a => !a.startsWith('-'))
  const functionalFlag = args.includes('--functional') || args.includes('-f')
  const noFunctionalFlag = args.includes('--no-functional')

  const isShared = project.name === SHARED_COMPONENTS_PROJECT.name

  const filename = positionArgs[0] || await consola.prompt(isShared ? '请输入组件名称（以端目录开头，如 pc/user-card）：' : '请输入组件名称：', {
    placeholder: '建议使用小写，多个单词用短横线连接',
  })

  if (!filename) {
    consola.error('请提供组件名称')
    return
  }

  const arr = filename.split('/')

  // 共享包组件：首段为端目录（pc/mobile → vue，uniapp → 小程序），其余为组件子路径
  let scope: SharedComponentScope | undefined
  if (isShared) {
    const [first] = arr
    if (!SHARED_COMPONENT_SCOPES.includes(first as SharedComponentScope) || arr.length < 2) {
      consola.error(`共享包组件需以端目录开头：pnpm create:component components <${SHARED_COMPONENT_SCOPES.join('|')}>/<name>`)
      return
    }
    scope = first as SharedComponentScope
    arr.shift()
  }

  // 获取最后一段作为组件名
  const name = arr.pop()!
  const names: NameInfo = {
    kebab: kebabCase(name),
    camel: camelCase(name),
    upperCamel: upperFirst(camelCase(name)),
  }
  const flavor = scope ? (scope === 'uniapp' ? 'uniapp' : 'vue') : project.flavor
  // 组件路径，组件都创建在项目 src 下（共享包多一层端目录；带子路径时按子路径落盘）
  const relDir = `src/${scope ? `${scope}/` : ''}${arr.join('/')}/${names.kebab}`.replace(/\/{2,}/g, '/')
  const dirPath = path.join(project.dir, relDir)

  if (!await confirmOverwrite(relDir, dirPath, { dir: true }))
    return

  fse.ensureDirSync(dirPath)

  if (flavor === 'uniapp') {
    renderUniapp(dirPath, names)
  }
  else {
    // 是否生成函数式 API：命令行标志优先，缺省交互询问（默认否）
    const withFunctional = functionalFlag || (!noFunctionalFlag && await consola.prompt('是否生成函数式 API（functional.ts，挂载 Xxx.confirm() / Xxx.useXxx() 静态方法）？', {
      type: 'confirm',
      initial: false,
    }))
    // 共享包内禁止包名自引用，getAppContext 用相对路径引包内 common
    const appContextImport = scope ? `${'../'.repeat(relDir.split('/').length - 1)}common/app-context` : '@octopus/components'
    renderVue(dirPath, names, withFunctional, appContextImport)
  }

  // 共享包组件：自动登记端桶文件（uniapp 只导出类型，组件经 easycom 引用；vue 导出组件 + 类型）
  let barrelRel: string | undefined
  if (scope) {
    barrelRel = `src/${scope}/index.ts`
    const exportPath = `./${[...arr, names.kebab].join('/')}${flavor === 'uniapp' ? '/common' : ''}`
    const barrelPath = path.join(project.dir, barrelRel)
    const content = fse.existsSync(barrelPath) ? fse.readFileSync(barrelPath, 'utf8') : ''
    if (!content.includes(`'${exportPath}'`)) {
      const body = content.replace(/^export \{\}\n?$/, '').trimEnd()
      fse.outputFileSync(barrelPath, `${body ? `${body}\n` : ''}export * from '${exportPath}'\n`)
    }
  }

  consola.start(`正在创建 ${project.name}/${relDir}`)

  execSync(`pnpm exec eslint "${relDir}"${barrelRel ? ` "${barrelRel}"` : ''} --fix`, { cwd: project.dir, stdio: 'inherit' })

  consola.success(`创建完成 ${project.name}/${relDir}${barrelRel ? `（已登记 ${barrelRel}）` : ''}`)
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

function renderVue(dirPath: string, { kebab, camel, upperCamel }: NameInfo, withFunctional: boolean, appContextImport = '@octopus/components') {
  // index.ts（选择函数式时用 Object.assign 挂载静态方法，对齐 antdv-next：Xxx.confirm() / Xxx.useXxx()）
  fse.outputFileSync(
    `${dirPath}/index.ts`,
    withFunctional
      ? `import { confirm, use${upperCamel} } from './functional'
import Internal${upperCamel} from './${kebab}.vue'

export const ${upperCamel} = Object.assign(Internal${upperCamel}, {
  confirm,
  use${upperCamel},
})

export * from './common'
`
      : `export { default as ${upperCamel} } from './${kebab}.vue'

export * from './common'
`,
    'utf8',
  )

  // functional.ts（函数式 API 公共文件：静态调用与 Holder 模式统一写这里，函数名按组件语义命名、不限于 confirm）
  if (withFunctional) {
    fse.outputFileSync(
      `${dirPath}/functional.ts`,
      `import type { Component } from 'vue'
import type { ${upperCamel}Api } from './common'
import { getAppContext } from '${appContextImport}'
import { createVNode, defineComponent, h, render, shallowRef } from 'vue'
import ${upperCamel} from './${kebab}.vue'

/**
 * 组件函数式 API 公共文件：静态调用与 Holder 模式统一写在这里（经 index.ts 挂载为组件静态方法）
 * - 纯静态调用（如 confirm，函数名按组件语义命名，不限于 confirm）：render 到 body、脱离组件树，
 *   vnode.appContext 兜底应用上下文（由 ConfigProvider 挂载时捕获）
 * - Holder 模式（需要组件树上下文 theme/locale/inject）：useXxx 返回 [api, Holder] 元组
 */

/** 纯静态函数式调用：${upperCamel}.confirm()（对齐 antdv-next Modal.confirm） */
export function confirm(): void {
  const container = document.createElement('div')
  document.body.appendChild(container)

  const vnode = createVNode(${upperCamel}, {
    // TODO: 透传 props；组件声明 close 事件后在此卸载：onClose: () => { render(null, container); container.remove() }
  })
  vnode.appContext = getAppContext()

  render(vnode, container)
}

/**
 * Holder 模式函数式 API（需要上下文场景）：const [${camel}, ${upperCamel}Holder] = use${upperCamel}()
 * Holder 渲染进调用方模板以继承组件树上下文；组件本体保持纯声明式，本层只做命令式适配
 * 实现要点见 .claude/rules/vue-conventions.md「注册与使用 - 函数式 API」
 */
export function use${upperCamel}(): [${upperCamel}Api, Component] {
  const visible = shallowRef(false)

  const api: ${upperCamel}Api = {
    open: () => {
      visible.value = true
    },
    close: () => {
      visible.value = false
    },
  }

  const ${upperCamel}Holder = defineComponent({
    name: '${upperCamel}Holder',
    // TODO: 组件声明 visible 等 props 后在此绑定（visible: visible.value、'onUpdate:visible': ...）
    setup: () => () => h(${upperCamel}, {}),
  })

  return [api, ${upperCamel}Holder]
}
`,
      'utf8',
    )
  }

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
${withFunctional
  ? `
export interface ${upperCamel}Api {
  open: () => void
  close: () => void
}
`
  : ''}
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
import { cn } from '@octopus/utils'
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
  <div
    :class="cn(classes?.root)"
    :style="styles?.root"
  >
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

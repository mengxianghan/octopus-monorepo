# Vue 模板编码规范（vue-mobile / vue-pc）

本文件适用于 `templates/vue-mobile` 与 `templates/vue-pc`。全模板通用规范（脚手架、文件命名、SFC 写法、utils 组织、store 通用规则）见 `common-conventions.md`。

## 与 uniapp 模板的差异

- **无 pages.json / 分包 / easycom 机制**：页面路由、组件注册遵循各模板自身的路由与构建约定，不适用 uniapp 规范中的页面注册、分包、`y-` / `x-` 组件前缀等条款。
- UI 组件库按各模板自身选型（如 vue-mobile 使用 vant），不适用 uniapp 的 wot-ui 相关约定。

## 组件规范

新增组件（不管是共享包组件还是私有组件）一律使用脚手架生成骨架（见公共规范「脚手架优先」），不要手写目录结构。本章约定**仅对 vue 组件生效**，uniapp 组件不适用（见 `uniapp-conventions.md`）。

### 目录结构（三文件固定，函数式按需）

```
<name>/
  <name>.vue      # 组件本体
  common.ts       # 全部类型定义与默认值（选择函数式时含 XxxApi）
  functional.ts   # 【可选】函数式 API 公共文件：静态调用 + Holder 模式统一写在此（见「注册与使用 - 函数式 API」）
  index.ts        # 桶文件（选择函数式时用 Object.assign 挂载函数式静态方法）
```

- **函数式 API 是创建期选项**：脚手架生成 vue 组件时交互询问「是否生成函数式 API」（默认否），也可用标志直接指定——`pnpm create:component vue-pc <name> --functional`（或 `-f`）生成、`--no-functional` 跳过。选择生成时追加 `functional.ts`、`common.ts` 含 `XxxApi`、`index.ts` 用 `Object.assign` 挂载；不生成时 `index.ts` 为纯 re-export（`export { default as Xxx } from './xxx.vue'`），后续需要时可手动补回函数式三件套。
- **`common.ts`**：组件的 props / emits / slots / provide / 函数式 API 类型集中在此，标准导出一组：
  `XxxInstance`、`XxxClassNames`、`XxxStyleNames`、`XxxProps`、`defaultXxxProps`、`XxxSlots`、`XxxEmits`、`XxxApi`、`XxxContext`、`xxxContextKey`。
  不需要的类型（如无跨层级注入、未选择函数式时的 `XxxApi`）可以省略，但不得在其他文件中重复定义这些类型。
- **`functional.ts`**（可选）：函数式 API 公共文件——**所有函数式入口（纯静态调用与 `useXxx` Holder 模式）统一写在这一个文件**，不按方法一文件拆分；纯静态函数名按组件语义命名（脚手架示例为 `confirm`，可改为 `open` / `show` 等任意语义名）。组件后续不再需要函数式调用时可删除，连同 `common.ts` 中的 `XxxApi` 与 `index.ts` 中的挂载一并移除。
- **`index.ts`**：桶文件，统一对外出口；选择函数式时用 `Object.assign` 把函数式 API 挂为组件静态方法（对齐 antdv-next 的 `Modal.confirm` / `Modal.useModal`）：

  ```ts
  import { confirm, useXxx } from './functional'
  import InternalXxx from './xxx.vue'

  export const Xxx = Object.assign(InternalXxx, { confirm, useXxx })

  export * from './common'
  ```

- `functional.ts` / `index.ts` 桶文件是 vue 结构与 uniapp 两文件结构（见 `uniapp-conventions.md`）的差异。
- 私有组件由脚手架生成同样的结构；生成后如确实用不到 `common.ts`（无对外类型、无语义键）可删除简化，但生成必须走脚手架，不手写文件。

### 命名

| 对象 | 规则 | 示例 |
| --- | --- | --- |
| 目录 / 文件名 | kebab-case，单词用短横线连接 | `user-card/`、`user-card.vue` |
| `defineOptions.name` | UpperCamelCase | `UserCard` |
| 类型名 | `XxxProps` / `XxxEmits` / `XxxSlots` / `XxxContext` / `XxxInstance` / `XxxClassNames` / `XxxStyleNames` | `UserCardProps` |
| 默认值对象 | `defaultXxxProps` | `defaultUserCardProps` |
| 注入键 | `xxxContextKey`（camelCase），值为 `Symbol` 并断言为 `InjectionKey<XxxContext>` | `userCardContextKey` |

- 组件文件/目录命名**不带前缀**；`src/components/` 全局组件的 `X` 前缀体现在**使用侧**标签上（见「注册与使用」），与 uniapp 的 `x-` 前缀约定同源，只是前缀不在文件名里。
- 脚手架支持传带子路径的名称（如 `pnpm create:component vue-pc components/business/pay-panel`），最后一段为组件名，按子路径落盘。

### 组件本体（xxx.vue）

固定写法，顺序如下：

```vue
<script setup lang="ts">
import type { XFooProps, XFooSlots, XFooEmits } from './common'
import { defaultXFooProps } from './common'

defineOptions({
  name: 'XFoo',
})

withDefaults(
  defineProps<XFooProps>(),
  defaultXFooProps,
)

defineSlots<XFooSlots>()

defineEmits<XFooEmits>()
</script>

<template>
  ...
</template>

<style scoped lang="scss">
</style>
```

- props/emits/slots 通过泛型宏声明，**不使用运行时声明**。
- props 必填项不带 `?`，可选项带 `?`；可选 props 的默认值一律放进 `defaultXxxProps` 对象，不散落在 `withDefaults` 第二个参数里写内联字面量（`defaultXxxProps` 本身是组件文件与 common.ts 之间唯一的默认值来源）。
- 跨端样式用 Tailwind 工具类，类名组合用 `@octopus/utils` 的 `cn`（根导出，clsx + tailwind-merge；不要引 `@octopus/utils/uniapp`）。

### 语义化 classes / styles

对齐 antdv-next 规范，类名/样式透传不使用 `custom-class` / `custom-style` 或散落的 `xxxClass` props，统一为语义化对象：

```ts
import type { CSSProperties } from 'vue'

export type XxxClassNames = 'root' | 'header' | 'body' // classes 可用的语义键
export type XxxStyleNames = 'root' | 'body' // styles 可用的语义键，与 ClassNames 独立定义、可不同

export interface XxxProps {
  classes?: Partial<Record<XxxClassNames, string>>
  styles?: Partial<Record<XxxStyleNames, CSSProperties>>
}
```

- 每个组件分别定义 `XxxClassNames` 与 `XxxStyleNames` 两个语义键联合，彼此独立（某个语义部分可以只支持类名不支持样式，反之亦然）。
- `root` 为必备语义键（组件根节点），其余按键名的语义结构命名，如 `header` / `body` / `left` / `title` / `right` / `content`。
- **例外**：无渲染根节点的纯 provider 组件（如 `config-provider`，内部 `<a-config-provider>` 不渲染 DOM 节点）不声明 `classes` / `styles`，类名无处可挂。
- 组件内将对应键合并到语义节点：类名用 `@octopus/utils` 的 `cn` 合并，样式用 vue 的 `normalizeStyle` 或与计算样式组成数组绑定：
  ```vue
  <div :class="cn('relative', classes?.root)" :style="styles?.root">
  <div :style="normalizeStyle([innerStyle, styles?.root])">
  ```

### 注册与使用

- vue 模板无 easycom 机制，`src/components/` 全局组件有两条并存的使用通道：
  - **全局通道（X 前缀标签，免 import）**：模板中以 **`X` 前缀标签**使用（`<XUserCard>`），由 `@octopus/vite/resolver` 的 `OctopusComponentResolver`（vite.config.ts 引入）映射到 `@/components/user-card` 自动导入（文件/目录命名不带前缀，前缀只在标签上）。`Components({ dirs: [] })` 已关闭插件的默认目录扫描，resolver 是唯一自动注册通道——**未显式 import 时不要写无前缀标签**（`<UserCard>` 无法解析），新增全局组件也无需任何注册动作。resolver 支持 `prefix` / `path` 配置项（默认 `X` / `@/components`），模板按默认值使用，不另行配置。
  - **独立引入（显式 import，用组件原名标签）**：在 `<script setup>` 中显式 `import { UserCard } from '@/components/user-card'`，模板用 **`<UserCard>`**（PascalCase，ESLint 对 script 注册的组件强制 PascalCase，不写 `<user-card>`）。需要调用函数式静态方法（`UserCard.confirm()` / `UserCard.useUserCard()`）时本来就要 import，模板同处使用原名标签即可。
  - 两条通道互不冲突：显式 import 的组件由 SFC 编译直接绑定，不经过 resolver；同页可同时出现 `<XUserCard>` 与 `<UserCard>`。
- **共享包组件与页面私有组件**：显式 `import`——共享包组件从 `@octopus/components` 桶文件引入（`import { ConfigProvider } from '@octopus/components'`），私有组件从使用方就近的组件目录 `index.ts` 桶文件引入。
- **组件附带的函数式 API 不走自动导入**，对齐 antdv-next 以**组件静态方法**形式暴露（`functional.ts` 中定义、桶文件 `Object.assign` 挂载，显式 import 组件后调用），按是否需要组件树上下文分两档：
  - **纯静态调用 `Xxx.confirm()`**（无需组件树上下文，函数名按组件语义命名、不限于 `confirm`）：`functional.ts` 中 `render` 到 body、脱离组件树；若组件内部依赖 app 级插件/全局注册组件，渲染时把应用 AppContext 挂到 vnode 上：`vnode.appContext = getAppContext()`（`@octopus/components` 导出；由 `ConfigProvider` 挂载时自动捕获，对齐 antdv-next 的 appContext 兜底机制）。
  - **Holder 模式 `Xxx.useXxx()`**（需要组件树上下文：主题/locale/注入等）：对齐 antdv-next `Modal.useModal()`，`useXxx()` 返回 `[api, Holder]` 元组——Holder 渲染进调用方模板（继承组件树上下文，天然有 appContext，无需 getAppContext 兜底），api 方法（`open` / `close` 等）以命令式调用：
    ```vue
    <script setup lang="ts">
    import { UserModal } from '@/components/user-modal'
    const [userModal, UserModalHolder] = UserModal.useUserModal()
    userModal.open({ title: '提示' })
    </script>
    <template>
      <UserModalHolder />
    </template>
    ```
    实现要点（以 `user-modal/functional.ts` 为例）：
    - **组件本体保持纯声明式**（`visible` + props + emits），`useXxx` 只是「命令式 → 声明式」适配层：内部 `shallowRef(visible)` + `reactive(props)`，api 方法只改这些 ref，不做任何渲染
    - Holder 是 `defineComponent` + `h(XxxModal, { ...props, visible, 'onUpdate:visible' })` 的薄壳，由调用方渲染进自己模板，因此继承组件树上下文
    - 状态在每次 `useXxx()` 调用时创建（闭包），同页多次调用即多个独立实例
    - `XxxApi` 类型定义放 `common.ts`，`useXxx` 经 `index.ts` 桶文件挂载/导出
  - 轻量场景也可只在桶文件导出独立命名函数 `showXxx`（不挂静态），使用方显式 import（`import { showUserCard } from '@/components/user-card'`）。
- 跨项目可复用的通用组件放在 `packages/components/src/`（按端分 `mobile/`、`pc/` 子目录）中，改动后所有消费项目生效；包内组件的依赖只能是 `@octopus/*` 包、vue、lodash-es 等包级依赖，**不能引用模板的 `@/` 别名**。
- 只在单个页面/功能内使用的组件，放到该页面目录下的 `components/` 中，不进入全局共享位置。
- 私有组件目录同样要求目录名与 `.vue` 文件名一致，便于需要时整体上移为共享组件。
- 模板中组件标签一律 PascalCase、自定义事件名一律 camelCase（`@antfu/eslint-config` 预设默认强制）。

### Slots

- 在 `common.ts` 的 `XxxSlots` 接口中定义，组件内用 `defineSlots<XxxSlots>()` 声明，不用运行时插槽声明。
- 具名插槽以插槽名为属性名；作用域插槽的返回值类型即插槽 props 类型：
  ```ts
  export interface ListSlots {
    default: () => void
    header: (props: { backgroundImage?: string }) => void
  }
  ```
- 插槽可选时在模板中可直接用 `$slots.xxx` 判断存在性（如 `v-if="$slots.footer"`），script 中需要响应式跟踪时用 `useSlots()`，两者均可。
- 默认插槽必须显式写 `default` 属性，不允许空接口。
- 模板中使用时插槽名一律 kebab-case：`<slot name="header" />`、`<template #header>`。

### Emits

- 在 `common.ts` 的 `XxxEmits` 接口中用**调用签名**形式定义，不用对象形式：
  ```ts
  export interface ListEmits {
    (e: 'update:loading', value: boolean): void
    (e: 'load-data'): void
  }
  ```
- 事件名 camelCase；`v-model` 写法的事件名用 `update:xxx`。
- 回调型 props（如 `onConfirm?: () => void`、`beforeClose?: () => Promise<boolean>`）与事件并存时：对外通知用 emit，props 回调用于调用方需要拿到 Promise 结果的场景，两者职责不混用。
- 组件内通过 `const emit = defineEmits<XxxEmits>()` 接收后调用，不要直接透传 props 里的 `onXxx` 函数。

### $attrs

- 允许在模板中直接使用 `$attrs`（如透传到内部元素 `<div v-bind="$attrs">`），也允许在 script 中用 `useAttrs()` 取到，两者均可。
- 组件默认开启属性透传（`inheritAttrs: true`），不强制关闭；仅当根元素不是实际渲染节点（如多根节点、根节点需要保留给 wrapper）时，才在 `defineOptions` 中按需设置 `inheritAttrs: false` 并显式 `v-bind="$attrs"`。
- 透传属性不要再声明为 props，避免重复定义。
- **class / style 不透传 `$attrs`**：组件需要对外提供类名/样式定制能力时，必须显式声明 `classes` / `styles` 语义化 props（见「语义化 classes / styles」一节），在根节点用 `cn(classes?.root)` / `styles?.root` 合并；禁止靠 `$attrs` 的 class/style 自动 fallthrough 作为样式定制入口（`$attrs` 仅用于事件、id、`data-*` 等其余属性的透传）。

### Provide / Inject

- 仅用于跨层级共享状态（组件树内部、组件与其插槽内容之间），props 能解决的场景不用 provide。
- 注入键集中定义在 `common.ts`：`xxxContextKey = Symbol('xxx') as InjectionKey<XxxContext>`，**禁止用字符串作 inject key、禁止散落定义 Symbol**。
- `XxxContext` 接口描述提供给后代的数据与方法，provide 时用 `reactive` 包裹保证响应性：
  ```ts
  provide<XxxContext>(xxxContextKey, reactive({ visible, close }))
  ```
- 后代组件中 `inject(xxxContextKey)` 后必须判空（组件可能被单独使用），为空时给出合理的降级行为，不直接非空断言。
- context 数据流向保持单向：后代通过 context 调用上层方法，不直接修改上层状态；需要修改时由上层在 context 中暴露明确的 mutation 方法。

### 修改组件的注意事项

- 修改 props/emits/slots 签名时同步更新 `common.ts` 中的类型与 `defaultXxxProps`。
- 新增/删除对外导出时同步更新 `index.ts` 桶文件，使用方只从桶文件引入，不深入 `./common`、`./xxx.vue` 单文件路径。

新增 vue 模板专属约定时记录在本文件。

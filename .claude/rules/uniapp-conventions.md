# uniapp 模板编码规范

本文件只记 uniapp 模板（`templates/uniapp`）专属规范；全模板通用规范（脚手架、文件命名、SFC 写法、utils 组织、store 通用规则）见 `common-conventions.md`。

## 组件规范

新增组件（不管是全局组件还是私有组件）一律使用脚手架生成骨架（见公共规范「脚手架优先」），不要手写目录结构。vue 侧的 `X` 前缀使用侧约定、函数式 API（`useXxx` + Holder、appContext 兜底）等仅适用 vue 组件，uniapp 不适用（见 `vue-conventions.md`）。

### 组件的三种归属

| 类型 | 位置 | 命名 | 注册方式 |
| --- | --- | --- | --- |
| **共享全局组件** | `packages/components/src/uniapp/<name>/`（`@octopus/components` 包，源码分发） | **不带前缀**，如 `container`（目录/文件名 `container/container.vue`，`defineOptions.name` 为 `Container`） | pages.json easycom `custom` 显式枚举映射（`^y-(container|fixed|list|modal|nav-bar|safe-area)$`，新增共享组件需同步追加枚举），页面中以 **`y-` 前缀标签**使用（`<y-container>`），免 import |
| **模板私有全局组件** | `src/components/` | 必须 `x-` 前缀，如 `x-foo` | easycom autoscan 自动注册，页面中免 import |
| **私有组件** | 使用方的 `components/` 子目录，如 `src/pages/user/components/` | 不带 `x-` 前缀，如 `pay-panel` | 使用页面中显式 `import` |

- 跨项目可复用的通用组件（container、fixed、list、modal、nav-bar、safe-area 等）放在 `@octopus/components` 包中，改动后所有消费项目生效；包内组件的依赖只能是 `@octopus/*` 包、vue、lodash-es 等包级依赖，**不能引用模板的 `@/` 别名**。
- 只在单个页面/功能内使用的组件，放到该页面目录下的 `components/` 中，不进入 `src/components/`。
- 私有组件目录同样要求目录名与 `.vue` 文件名一致，便于需要时整体迁移为全局组件。
- 私有组件同样用脚手架生成，组件名参数传完整路径前缀（如根目录执行 `pnpm create:component uniapp subpackages/user/pages/info/components/pay-panel`），脚手架按最后一段组件名落盘，生成不带 `x-` 前缀的两文件结构；script 内的类型声明方式（`defineProps<T>` 泛型、`virtualHost` 等）与全局组件保持一致。
- 脚手架生成到 `src/components/`（模板私有全局组件）；要沉淀为共享组件时，手动把组件目录移入 `packages/components/src/uniapp/`（去掉 `x-` 前缀与 name 的 `X` 前缀）、从包 `src/uniapp/index.ts` 桶导出类型，并在 uniapp 模板 pages.json 的 easycom 枚举规则中追加组件名（页面中以 `y-` 前缀标签使用）。
- **包内组件引用其他组件（含包内兄弟组件与 wot-ui 等第三方组件）必须显式 `import`**（如 `import SafeArea from '../safe-area/safe-area.vue'`），不依赖宿主 easycom——easycom 规则对 node_modules 内文件不保证生效；第三方组件还需在包 package.json 声明对应依赖（可选 peer + devDep）。
- 包内组件使用 tailwind 类时无需包内配置：样式由宿主 tailwind 扫描生成（content 已覆盖包路径），语义色/图标等 token 来自 `@octopus/tailwind` 预设；**只使用标准工具类与预设 token，不依赖宿主的全局自定义类**（如 btn 之类的类在包内是无效死类）。

### 命名

| 对象 | 规则 | 示例 |
| --- | --- | --- |
| 目录 / 文件名 | kebab-case，单词用短横线连接 | `x-user-card/`、`x-user-card.vue` |
| `defineOptions.name` | UpperCamelCase | `XUserCard` |
| 类型名 | `XxxProps` / `XxxEmits` / `XxxSlots` / `XxxContext` / `XxxInstance` / `XxxClassNames` / `XxxStyleNames`（Xxx 为去掉 `x-` 前缀的 UpperCamel） | `UserCardProps` |
| 默认值对象 | `defaultXxxProps` | `defaultUserCardProps` |
| 注入键 | `xxxContextKey`（camelCase），值为 `Symbol` 并断言为 `InjectionKey<XxxContext>` | `userCardContextKey` |

支持传带子路径的名称（如 `pnpm create:component uniapp components/business/x-pay`），最后一段为组件名，自动落到 `src/components/business/x-pay/`。

### 目录结构（两文件固定）

```
src/components/x-foo/
  x-foo.vue    # 组件本体
  common.ts    # 全部类型定义与默认值
```

- **`common.ts`**：组件的 props / emits / slots / provide 类型集中在此，标准导出一组：
  `XxxInstance`、`XxxClassNames`、`XxxStyleNames`、`XxxProps`、`defaultXxxProps`、`XxxSlots`、`XxxEmits`、`XxxContext`、`xxxContextKey`。
  不需要的类型（如无跨层级注入）可以省略，但不得在其他文件中重复定义这些类型。
- 私有组件由脚手架生成同样的两文件结构；生成后如确实用不到 `common.ts`（无对外类型、无语义键）可删除简化为单文件，但生成必须走脚手架，不手写文件。
- 两文件结构为 uniapp 模板专属；vue 模板（vue-mobile / vue-pc）为三文件结构（多一个 `index.ts` 桶文件），见 `vue-conventions.md`。

### 组件本体（x-foo.vue）

固定写法，顺序如下：

```vue
<script setup lang="ts">
import type { XFooProps, XFooSlots, XFooEmits } from './common'
import { defaultXFooProps } from './common'

defineOptions({
  name: 'XFoo',
  options: {
    virtualHost: true, // 小程序端必需，保持样式隔离与事件透传
  },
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
- 跨端样式用 Tailwind 工具类，类名组合用 `@octopus/utils/uniapp` 的 `cn`。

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
- 组件内将对应键合并到语义节点：类名用 `@octopus/utils/uniapp` 的 `cn` 合并，样式用 vue 的 `normalizeStyle` 或与计算样式组成数组绑定：
  ```vue
  <view :class="cn('relative', classes?.root)" :style="styles?.root">
  <view :style="normalizeStyle([innerStyle, styles?.root])">
  ```

### 注册与使用

- 模板私有全局组件通过 `src/pages.json` 的 easycom `autoscan` 自动注册：目录名与 `.vue` 文件名必须一致（`x-foo/x-foo.vue`），页面中**直接使用标签 `<x-foo />`，无需 import**；共享包组件经 easycom `custom` 枚举映射，以 `y-` 前缀标签使用（见「组件的三种归属」）。
- 私有组件不在 autoscan 范围内，由使用方显式 `import`（别名 `@/pages/user/components/pay-panel.vue`）。
- 模板中标签一律 kebab-case（easycom 与小程序端约束），自定义事件名同样 kebab-case。
- 向页面外暴露组件实例类型时使用 `XxxInstance`（供 `ref` 标注）；跨层级共享状态用 `xxxContextKey` + `provide/inject`，不要透传 props。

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
- 模板中使用时标签与插槽名一律 kebab-case：`<slot name="header" />`、`<template #header>`。

### Emits

- 在 `common.ts` 的 `XxxEmits` 接口中用**调用签名**形式定义，不用对象形式：
  ```ts
  export interface ListEmits {
    (e: 'update:loading', value: boolean): void
    (e: 'load-data'): void
  }
  ```
- 事件名 kebab-case（小程序端自定义事件名不支持大写字母）；`v-model` 写法的事件名用 `update:xxx`。
- 回调型 props（如 `onConfirm?: () => void`、`beforeClose?: () => Promise<boolean>`）与事件并存时：对外通知用 emit，props 回调用于调用方需要拿到 Promise 结果的场景（参考 modal 组件的 `beforeClose`），两者职责不混用。
- 组件内通过 `const emit = defineEmits<XxxEmits>()` 接收后调用，不要直接透传 props 里的 `onXxx` 函数。

### $attrs

- 允许在模板中直接使用 `$attrs`（如透传到内部元素 `<view v-bind="$attrs">`），也允许在 script 中用 `useAttrs()` 取到，两者均可。
- 组件默认开启属性透传（`inheritAttrs: true`），不强制关闭；仅当根元素不是实际渲染节点（如多根节点、根节点需要保留给 wrapper）时，才在 `defineOptions` 中按需设置 `inheritAttrs: false` 并显式 `v-bind="$attrs"`。
- 透传属性不要再声明为 props，避免重复定义。
- **class / style 不透传 `$attrs`**：组件需要对外提供类名/样式定制能力时，必须显式声明 `classes` / `styles` 语义化 props（见「语义化 classes / styles」一节），在根节点用 `cn(classes?.root)` / `styles?.root` 合并；禁止靠 `$attrs` 的 class/style 自动 fallthrough 作为样式定制入口（`$attrs` 仅用于事件、id、`data-*` 等其余属性的透传）。

### Provide / Inject

- 仅用于跨层级共享状态（组件树内部、组件与其插槽内容之间），props 能解决的场景不用 provide。
- 注入键集中定义在 `common.ts`：`xxxContextKey = Symbol('x-xxx') as InjectionKey<XxxContext>`，**禁止用字符串作 inject key、禁止散落定义 Symbol**。
- `XxxContext` 接口描述提供给后代的数据与方法，provide 时用 `reactive` 包裹保证响应性：
  ```ts
  provide<XxxContext>(xxxContextKey, reactive({ visible, close }))
  ```
- 后代组件中 `inject(xxxContextKey)` 后必须判空（组件可能被单独使用），为空时给出合理的降级行为，不直接非空断言。
- context 数据流向保持单向：后代通过 context 调用上层方法，不直接修改上层状态；需要修改时由上层在 context 中暴露明确的 mutation 方法。

### 修改组件的注意事项

- 修改 props/emits/slots 签名时同步更新 `common.ts` 中的类型与 `defaultXxxProps`。
- 组件依赖 `virtualHost: true`，**不要删除** `defineOptions`，否则小程序端类名/事件绑定会失效。

## 页面规范

新增页面一律使用脚手架生成骨架（见公共规范「脚手架优先」），不要手写文件。

### 位置与命名

- 页面目录固定在 `src/pages/` 下，标准结构为 `src/pages/<name>/index.vue`（目录 + `index.vue`）。
- **主包 `src/pages/` 只保留 tabBar 页面**；非 tab 页面一律放对应业务模块的子包（`src/subpackages/<模块>/pages/`，见「分包规范」章节）。
- 目录名 kebab-case，多个单词用短横线连接，如 `src/pages/shopping-car/`。
- 脚手架支持直接传 `.vue` 后缀生成单文件（`pnpm create:page uniapp pages/foo/index.vue`），但除非确有必要，统一用目录形式，与现有页面保持一致。

### 注册 pages.json（手动）

**脚手架只生成 `.vue` 文件，不修改 pages.json**，创建后需手动注册。在 `src/pages.json`（JSONC，允许注释）的 `pages` 数组尾部追加：

```jsonc
{
  "path": "pages/user/info/index",      // 相对 src/ 的路径，不含扩展名
  "style": {
    "navigationBarTitleText": "用户信息"
  },
  "meta": {
    "requiresAuth": true                // 需要登录态时加，路由守卫会自动拦截跳登录页
  }
}
```

- 脚手架运行结束会打印需注册的 path，直接复制使用。
- `pages` 数组**第一项是应用启动页**，新页面一律追加到数组尾部，不要插入最前。
- 需要登录的页面通过 `meta.requiresAuth: true` 声明（`src/router/index.ts` 的守卫统一处理重定向，页面内不自己写登录判断）。
- 分包页面见「分包规范」章节（`subpackages/<模块>/pages/<页面>`），注册到 `subPackages` 数组。
- tab 页面需同时加入 `tabBar.list`；tab 页面之间切换用 `switchTab`，不能用 `navigateTo`（可用 `@/utils` 的 `switchTabToIndex` 等导航封装）。

### 页面骨架

```vue
<script setup lang="ts">
</script>

<template>
  <view>
    ...
  </view>
</template>

<style scoped lang="scss">
</style>
```

- 页面整体结构通常包一层 `y-container`（自动处理导航栏/tabBar 占位、背景图等），参考 `src/subpackages/user/pages/login/index.vue`。
- 页面标题在 `pages.json` 的 `navigationBarTitleText` 中配置，不在页面里自绘导航栏（除非设计稿要求，用 `y-nav-bar`）。

### 页面内的组织

- 仅本页使用的私有组件放在页面目录下的 `components/` 子目录，不带 `x-` 前缀，显式 import（见「组件规范」章节）。
- 登录态、用户信息从 `@/store` 读取；接口请求走 `@/utils` 的 `http` 实例。
- **页面跳转统一走页面级导航方法**（定义在 `src/utils/navigator.ts`，经 `@/utils` 桶导出）：每个目标页面一个独立导出函数，参数统一为 query 对象（可选字段、便于扩展），如 `navigateToUserInfo({ id })`，内部直接调 `router.navigateTo({ path, query })`（`@/router` 的 uni-vant-router 实例原生支持 query 对象，值可为 string / number / 数组，由 router 拼 querystring）。页面内**不内联** `navigateTo`、不出现路由路径字符串、不自定义 `openXxx` 包装方法，也不直接调 `uni.navigateTo` 等原始 API。新增页面时在 `navigator.ts` 补对应方法（小程序 `onShareAppMessage` 的分享 path 除外，它必须是路径字符串）。
- 页面路径引用静态资源用 `/static/...` 绝对路径（如 tabBar 图标）。

### 其他

- 路由跳转的路径必须与 `pages.json` 注册的 path 一致（含前导 `/`，如 `/pages/user/index`、`/subpackages/user/pages/info/index`）。

## 分包规范

分包按业务/模块分组，统一放在 `src/subpackages/` 下。新增分包页面一律使用脚手架生成，创建后需手动注册到 `src/pages.json` 的 `subPackages`。

### 目录结构

```
src/subpackages/
  shop/                    # 模块名 kebab-case，即业务/模块名
    pages/                 # 模块页面，结构与主包一致（页面目录 + index.vue）
      goods-list/
        index.vue
      goods/
        detail/
          index.vue
    apis/                  # 模块私有接口封装
    utils/                 # 模块私有工具
    store/                 # 模块私有 Pinia store
    constants/             # 模块私有常量
  order/
    pages/
      list/
        index.vue
    apis/
    utils/
    store/
    constants/
```

- 每个模块是 `src/subpackages/` 下的一个一级目录，**目录结构镜像主包**：`pages`（页面）、`apis`（接口）、`utils`（工具）、`store`（状态）、`constants`（常量）五个目录按需保留；模块私有的代码一律放自己模块内。
- 路由路径 = `/subpackages/<模块>/pages/<页面路径>/index`，如 `/subpackages/shop/pages/goods/detail/index`。
- 模块内文件之间用相对路径引用；引用主包共享代码（`@/components`、`@/utils`、`@/store`、`@/constants`、`@/apis`）统一用 `@/` 别名。

### 主包只存 tabBar 页面

- `src/pages/` 下**只保留 `tabBar.list` 中注册的页面**；新增非 tab 页面一律进对应业务模块的子包。
- 主包保留全局共享代码：`src/components/`（全局组件）、`src/utils/`、`src/constants/`、`src/apis/`、`src/store/`、`src/layouts/`、`src/static/` 等。
- **子包之间禁止相互引用**；两个模块都要用的代码，先上提到主包对应目录，再从 `@/` 引入。

### 子包 store 约定

- 子包私有 store 放在 `subpackages/<模块>/store/`，文件名与写法遵循公共规范的 store 规则。
- **不注册**主包 `src/store/index.ts` 桶文件——主包桶引用子包代码会把子包代码打进主包，导致分包失效。子包页面直接 import 本模块 store（如 `import { useXxxStore } from '../store/xxx'` 或别名 `@/subpackages/<模块>/store/xxx`）。
- 全局共享 store 仍在 `src/store/` 编写并照常注册桶文件。

### 创建

```bash
# 在 monorepo 根目录执行
pnpm create:page uniapp subpackages/shop/pages/goods-list   # 生成 src/subpackages/shop/pages/goods-list/index.vue
pnpm create:page uniapp subpackages/shop/pages/goods/detail # 支持多级页面路径
```

脚手架生成 `.vue` 文件（`<view>` 骨架）后结束，**注册需手动完成**，在 `src/pages.json`（JSONC，允许注释）中添加：

```jsonc
// 首个分包需新增 subPackages 键；模块已存在则在该模块的 pages 数组中追加
"subPackages": [
  {
    "root": "subpackages/shop",
    "pages": [
      {
        "path": "pages/goods-list/index",              // 相对 root，不含扩展名
        "style": {
          "navigationBarTitleText": "商品列表"
        }
      }
    ]
  }
]
```

- 模块目录不存在时，先按「目录结构」创建 `subpackages/<模块>/`（含五个子目录）再生成页面。
- 新页面一律追加到数组尾部。
- 登录控制同样通过 `meta.requiresAuth`（生成后可手动在 pages.json 的对应条目上补 `"meta": { "requiresAuth": true }`）。

### 约束

- **tabBar 页面必须放在主包**（`src/pages/`），分包页面不能进 `tabBar.list`。
- 分包页面跳转用 `navigateTo`（`@/utils` 导航封装），路径写完整 `/subpackages/<模块>/pages/<页面>/index`。
- 需要预下载时在 `pages.json` 的 `preloadRule` 中配置，不在分包目录内做约定。
- 分包之间、分包与主包之间共享的组件必须放到 `src/components/`（`x-` 前缀，全局注册）；只有单个模块内部使用的组件才允许放在该模块 `components/` 中（如 `src/subpackages/shop/components/`，私有组件不带 `x-` 前缀、显式 import，见「组件规范」章节）。
- 路由表由 `src/router/index.ts` 从 `pages.json` 合并 `pages` + `subPackages` 生成，新增分包页面无需改路由代码。

## Store 差异

store 通用规则（组合式写法、桶文件、持久化等）见公共规范，uniapp 模板特有约定：

- **子包私有 store 例外**：放在 `src/subpackages/<模块>/store/` 下，不注册主包桶文件，由子包页面直接 import（详见「分包规范 - 子包 store 约定」）。
- 持久化的 `storage`（`@/utils` 导出）为 `uni-vant-storage` 封装。

## 数据脚本与目录规范

约定 `scripts/` 数据脚本、`package.json` 命令与生成数据的存放方式。新增数据生成脚本、引入新的数据源时遵循本节。

### scripts/ 脚本与 package.json 命令

- `scripts/` 下的**每个顶层脚本必须在 `package.json` 的 `scripts` 段注册一条命令**，通过 `pnpm <命令>` 调用，不直接 `node scripts/xxx`。
- 命令前缀按职责区分，新增时跟随对应前缀：

| 前缀 | 职责 | 示例 |
| --- | --- | --- |
| `gen:*` | 数据生成（构建脚本） | `gen:xxx-data` |
| `create:*` | 脚手架（页面/组件/store），monorepo 根目录执行 | `create:page` |
| `dev:*` / `build:*` / `preview:*` / `upload:*` | 应用生命周期 | `dev:h5`、`build:mp-weixin:prod` |

- **数据生成脚本一律用 TypeScript**（`esno scripts/build-<产物>.ts` 直跑，与 `create:*` 同款），命名 `build-<产物>.ts`；保持脚本风格，不引严格类型。
- `mp-weixin/` 下的 CI 脚本（preview/upload）用 node（miniprogram-ci 生态），属例外，不套用本条。
- 数据生成脚本**构建成功后在结尾打印使用提示**（产物位置 + 消费方式，如云导入步骤、中间件伺服路径）。

### 数据存放三层

| 层 | 位置 | git | 内容 |
| --- | --- | --- | --- |
| 源数据缓存 | `.tmp/<包名或仓库名>/` | 忽略 | 第三方原始数据（如 `.tmp/some-dataset/`）。随时可删，脚本缺源时打印下载命令 |
| 构建产物 | `data/<产物>/` | **入库** | 云导入 JSON、被 dev 中间件/运行时代码引用的分块数据 |
| 真临时 | `.tmp/` 根下随意 | 忽略 | 调试截图、探针输出、日志 |

**判断标准一句话**：可再生 = 缓存留 `.tmp/`；交付物（被运行时代码引用，或重新生成成本高）= `data/` 入库。`data/` 入库后新机器 clone 零构建即可用（导云库 / 起 dev server）。

### 数据源管理

- 第三方数据**fork 到自己的 GitHub 账号**后再用，构建脚本内**固定 commit hash** 下载（脚本顶部 `SRC_COMMIT` 常量），保证可复现。
- 数据有错的修复路径：改自己 fork → 改脚本内 `SRC_COMMIT` 为新 hash → 重跑 `pnpm gen:*` → 重新导入。
- 上游仓库通常没有 `package.json`，**不要**尝试把它声明成 npm/pnpm 依赖装进 node_modules。

### 其他

- 数据生成脚本的产物路径、下载提示、文档（`docs/*.md`）三者保持一致，改路径时同步改。
- `.tmp/` 已被全局 gitignore（`~/.gitignore_global` 的 `*.tmp`）覆盖，其中的文件不进本仓库；`data/` 不在该规则内，默认入库，无需额外配置。
- **微信云数据库导入只认 `.json` 扩展名 + JSON Lines 内容**（每行一个文档）：JSON 数组内容报「导入数据格式不正确」，`.jsonl` 扩展名在导入对话框选不到。云导入产物一律 `xxx.json` 名 + JSONL 内容。

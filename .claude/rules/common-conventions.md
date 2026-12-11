# 项目级编码规范

本文件约定 monorepo 内**所有模板**（`templates/uniapp`、`templates/vue-h5`、`templates/vue-pc`）、**业务应用**（`apps/*`）与共享包（`packages/*`，`@yiheng/*`）通用的编码规范。各模板专属规范见：

- uniapp 模板：`uniapp-conventions.md`
- vue 模板（vue-h5 / vue-pc）：`vue-conventions.md`

## 脚手架优先

- 新增**页面 / 组件 / store** 一律使用脚手架生成骨架，**不手写文件**。脚手架在 monorepo 根目录，执行：

  ```bash
  pnpm create:package <name> [description] [--tsdown|--vite] [--example|--no-example]  # 共享包（packages/<name>，构建方式交互选择缺省 tsdown，example 示例页交互选择缺省否）
  pnpm create:page <项目名> <path>                      # 页面
  pnpm create:component <项目名> <name> [--functional]  # 组件
  pnpm create:store <项目名> <path> [name]              # store
  ```

  项目类命令第一个参数为目标项目名（`uniapp` / `vue-h5` / `vue-pc`，即 `templates/` 或 `apps/` 下的目录名）；`path` / `name` 均相对 `src/`、支持子路径。各命令详细语义见对应章节（组件见各模板规范，store 见「Store 通用规则」），使用方式与示例同步维护在根 `README.md`「代码脚手架」。
- **共享包组件**同样走脚手架：项目名传 `components`，组件名以端目录开头（`pc` / `mobile` / `uniapp`），如 `pnpm create:component components pc/user-card` → `packages/components/src/pc/user-card/`；端目录决定组件类型（`pc` / `mobile` → vue 结构，`uniapp` → 两文件结构），生成后自动登记端桶文件 `src/<端>/index.ts`（uniapp 端只导出 `common` 类型，组件经 easycom 引用）。包内代码禁止 `@/` 别名与包名自引用（`getAppContext` 等包内模块用相对路径引入，脚手架已处理）。
- 目标已存在时脚手架会交互询问是否覆盖（确认后目录型目标先清空再生成，保留 `node_modules`），各创建命令行为一致。
- 脚手架生成后自动执行 `eslint --fix`；提交前需通过 `pnpm lint` 与 `pnpm type-check`。

## 文件命名：统一 kebab-case

- 所有源码文件（`.ts` / `.vue` 等）文件名一律 **kebab-case**：多单词用短横线连接（`call-interceptor.ts`、`show-toast.ts`、`use-modal.ts`），单单词文件全小写（`emitter.ts`、`storage.ts`）。
- 缩写词按单词边界拆分；习惯连写的视为一个词，如 `is-ios.ts`、`is-nan.ts`、`is-wechat.ts`。
- composable 文件名与导出名对应：`useModal` → `use-modal.ts`。
- **例外**（保持社区/框架约定，不强制 kebab-case）：
  - 文档文件 `README.md`、`CLAUDE.md` 保持全大写
  - Vue 根组件 `App.vue` 保持 PascalCase

## Vue SFC 写法

- 始终使用 `<script setup lang="ts">` + `<style scoped lang="scss">`。
- 模板中组件标签与自定义事件名的大小写各模板不同：uniapp 一律 kebab-case（easycom 与小程序端约束，见 `uniapp-conventions.md`）；vue 模板组件标签 PascalCase、自定义事件 camelCase（`@antfu/eslint-config` 预设默认强制，见 `vue-conventions.md`）。

## utils 组织：一个方法一个文件

- 工具方法拆成**独立文件**，文件名与主导出方法名对应（`onAppInit` → `on-app-init.ts`），一个文件不塞多个互不相关的方法；方法间需要共享的常量/类型，由被依赖方文件导出（如 `on-app-ready.ts` 从 `on-app-init.ts` 引入 `EMIT_NAME`）。
- **聚合型模块例外**，允许单文件多导出：`navigator.ts`（页面级导航方法集）、`storage.ts`、`feedback.ts`、`http.ts`。
- 每个 utils 目录的 `index.ts` 桶文件统一导出，业务代码从桶文件引入（模板内为 `@/utils`），不深入单文件路径。
- 适用目录：模板/应用 `src/utils/`、`src/subpackages/<模块>/utils/`、`packages/utils/src/`、`packages/composables/src/`。

## HTTP 模块：命名 http，命名空间导出

- HTTP 实例文件统一命名 `http.ts`（**不叫 `request.ts`**），内部用 `createHttp` 创建命名实例（如 `basic`）。
- 桶文件**统一以命名空间导出**（各模板/app 一致，不平铺）：`export * as http from './http'`，调用处 `http.basic.get(...)`。
- 文档与规则中提及该模块时一律称 `http` 实例。

## 请求通道目录：http/，不叫 request/

- `src/utils/` 下承载请求通道的目录统一命名 `http/`（**不叫 `request/`**），内部按通道拆分文件，如 `http/cloud.ts`（云函数通道）、`http/db.ts`（数据库直连通道）、`http/http.ts`（HTTP 实例）。
- 桶文件按通道命名空间导出：`export * as cloud from './http/cloud'`、`export * as db from './http/db'`、`export * as http from './http/http'`，调用处 `cloud.callCloud(...)`、`db.getDb(...)`、`http.basic.get(...)`。
- **例外**：小程序端为避免 chunk 循环依赖，允许 apis/service 层直引具体模块（`@/utils/http/cloud`、`@/utils/http/db`），需在文件内注释说明原因（先例：mengchongshizi `src/apis/voice.ts`）。

## 类型定义：types/ 按实体拆分，深路径引入

- **业务实体类型**（云数据库集合文档、聚合结果、接口出入参等）放 `src/types/`，按数据实体一文件一模块：`src/types/<实体>.ts`（如 `book.ts`、`record.ts`）。
- **消费方深路径引入**：`import type { RecordDoc } from '@/types/record'`，**不建桶文件**、不从 `@/types` 引入。
- 模块文件为 `.ts` + 显式 `export interface` / `export type`，**不使用 `.d.ts`**（工具自动生成的声明文件如 `auto-imports.d.ts`、`typed-router.d.ts`、`global.d.ts` 除外）。
- 云数据库集合文档统一 `XxxDoc` 命名（如 `BookDoc`、`RecordDoc`）；存量未带 `Doc` 后缀的类型（如 manage 的 `Board`）维持现状，新增文档类型按此命名。
- **子包私有类型**放 `src/subpackages/<模块>/types/`（镜像主包结构），由子包内相对路径 import，不进主包 `src/types/`；两个模块都要用的类型先上提到 `src/types/`。
- 类型导入使用 `import type`（ESLint `@typescript-eslint/consistent-type-imports` 强制）。
- `src/types/` 模块文件可相互 import，禁止反向依赖 utils / store / apis。

### 边界（以下类型不进入 types/）

| 类型 | 位置 |
| --- | --- |
| 组件契约类型（`XxxProps` / `XxxEmits` / `XxxSlots` / `XxxInstance` 等） | 各组件 `common.ts` |
| 枚举联合类型 | `src/enums/`，与枚举常量同文件（存量与实体同文件的维持现状，如 songguo 的 `FlowType` 在 `types/record.ts`） |
| store 私有 state 形状 | 各自 store 文件内 |
| 纯工具内部类型、页面内联的一次性类型 | 各自文件内；有复用价值时按上述规则上提 |

## Store 通用规则

- **一律使用组合式（setup）风格**，不再新建 options 风格的 store：

  ```ts
  import { defineStore } from 'pinia'

  export const useUserCardStore = defineStore('userCard', () => {
    return {}
  })
  ```

  state → `ref`、getters → `computed`、actions → 普通函数。注意：setup 风格没有 `$reset()`，需要重置能力时在 store 内自己暴露一个 `reset()` 函数。
- store 为扁平单文件 `src/store/<name>.ts`，不建目录；脚手架 path 参数**相对 `src/`**、始终决定落盘位置（`src/<path>.ts`，容忍 `.ts` 后缀），不默认补 `store/` 前缀（如 `pnpm create:store <项目名> store/user` → `src/store/user.ts`；uniapp 子包私有 store 传 `subpackages/<模块>/store/<name>`）。
- **页面级 store**：仅单个页面使用的 store 放页面目录内（如 `pnpm create:store <项目名> pages/login` → `src/pages/login.ts`），不注册 `src/store/index.ts` 桶文件，由页面就近显式 import。
- 命名由脚手架自动转换：导出函数 `use<UpperCamel>Store`（如 `useUserStore`）；store id camelCase，全局唯一，重名会导致状态串库（同页面/同应用内不要创建同名 store）。store 名缺省取路径末段，**可用第二参数显式覆盖（不影响落盘位置）**：`pnpm create:store <项目名> pages/login user` → `src/pages/login.ts`（`useUserStore` / id `'user'`）。
- 全局共享的 store 必须在 `src/store/index.ts` 桶文件中导出（`export { useUserCardStore } from './user-card'`）；业务代码统一从桶文件引入（`import { useUserCardStore } from '@/store'`），不直接深入单文件路径。页面级 store 与 uniapp 子包私有 store 例外，不注册桶文件、就近显式 import。
- **状态持久化**：不使用持久化插件（无 pinia-plugin-persistedstate），需要持久化的字段手动读写 `storage`（`@/utils` 导出）：
  - state 初始值从 storage 恢复：`const token = ref(storage.getItem(STORAGE_TOKEN, ''))`
  - 变更后同步写回：`storage.setItem(STORAGE_USER_INFO, userInfo)`
  - storage 的 key 统一定义在 `src/constants/index.ts`，命名 `STORAGE_XXX`，不要散落字符串字面量。
  - 只有真正需要跨启动保留的字段才持久化（如 token、userInfo），页面级临时状态留在内存。
- store 内不发起路由跳转、不弹 UI 提示（toast/modal），这些副作用留给调用方或专门的工具函数。

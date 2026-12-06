# 项目级编码规范

本文件约定 monorepo 内**所有模板**（`templates/uniapp`、`templates/vue-mobile`、`templates/vue-pc`）与共享包（`packages/*`）通用的编码规范。各模板专属规范见：

- uniapp 模板：`uniapp-conventions.md`
- vue 模板（vue-mobile / vue-pc）：`vue-conventions.md`

## 脚手架优先

- 新增**页面 / 组件 / store** 一律使用脚手架生成骨架，**不手写文件**。脚手架在 monorepo 根目录，执行：

  ```bash
  pnpm create:page <项目名> <name>       # 页面
  pnpm create:component <项目名> <name>  # 组件
  pnpm create:store <项目名> <name>      # store
  ```

  第一个参数为目标项目名（`uniapp` / `vue-mobile` / `vue-pc`，即 `templates/` 或 `apps/` 下的目录名）。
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
- 模板中组件标签与自定义事件名一律 kebab-case。

## utils 组织：一个方法一个文件

- 工具方法拆成**独立文件**，文件名与主导出方法名对应（`onAppInit` → `on-app-init.ts`），一个文件不塞多个互不相关的方法；方法间需要共享的常量/类型，由被依赖方文件导出（如 `on-app-ready.ts` 从 `on-app-init.ts` 引入 `EMIT_NAME`）。
- **聚合型模块例外**，允许单文件多导出：`navigator.ts`（页面级导航方法集）、`storage.ts`、`feedback.ts`、`http.ts`。
- 每个 utils 目录的 `index.ts` 桶文件统一导出，业务代码从桶文件引入（模板内为 `@/utils`），不深入单文件路径。
- 适用目录：模板 `src/utils/`、`src/subpackages/<模块>/utils/`、`packages/utils/src/`、`packages/composables/src/`。

## HTTP 模块：命名 http，命名空间导出

- HTTP 实例文件统一命名 `http.ts`（**不叫 `request.ts`**），内部用 `createHttp` 创建命名实例（如 `basic`）。
- 桶文件**统一以命名空间导出**（各模板一致，不平铺）：`export * as http from './http'`，调用处 `http.basic.get(...)`。
- 文档与规则中提及该模块时一律称 `http` 实例。

## Store 通用规则

- **一律使用组合式（setup）风格**，不再新建 options 风格的 store：

  ```ts
  import { defineStore } from 'pinia'

  export const useUserCardStore = defineStore('userCard', () => {
    return {}
  })
  ```

  state → `ref`、getters → `computed`、actions → 普通函数。注意：setup 风格没有 `$reset()`，需要重置能力时在 store 内自己暴露一个 `reset()` 函数。
- store 为扁平单文件 `src/store/<name>.ts`，不建目录；支持子路径传参（如 `pnpm create:store <项目名> module/foo` → `src/store/module/foo.ts`）。
- 命名由脚手架自动转换：导出函数 `use<UpperCamel>Store`（如 `useUserStore`）；store id camelCase、与文件名一致（如 `defineStore('userCard', ...)`），全局唯一，重名会导致状态串库。
- 每个 store 文件必须在 `src/store/index.ts` 桶文件中导出（`export { useUserCardStore } from './user-card'`）；业务代码统一从桶文件引入（`import { useUserCardStore } from '@/store'`），不直接深入单文件路径。
- **状态持久化**：不使用持久化插件（无 pinia-plugin-persistedstate），需要持久化的字段手动读写 `storage`（`@/utils` 导出）：
  - state 初始值从 storage 恢复：`const token = ref(storage.getItem(STORAGE_TOKEN, ''))`
  - 变更后同步写回：`storage.setItem(STORAGE_USER_INFO, userInfo)`
  - storage 的 key 统一定义在 `src/constants/index.ts`，命名 `STORAGE_XXX`，不要散落字符串字面量。
  - 只有真正需要跨启动保留的字段才持久化（如 token、userInfo），页面级临时状态留在内存。
- store 内不发起路由跳转、不弹 UI 提示（toast/modal），这些副作用留给调用方或专门的工具函数。

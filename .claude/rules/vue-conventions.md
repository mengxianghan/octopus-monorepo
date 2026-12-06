# Vue 模板编码规范（vue-mobile / vue-pc）

本文件适用于 `templates/vue-mobile` 与 `templates/vue-pc`。全模板通用规范（脚手架、文件命名、SFC 写法、utils 组织、store 通用规则）见 `common-conventions.md`。

## 与 uniapp 模板的差异

- **无 pages.json / 分包 / easycom 机制**：页面路由、组件注册遵循各模板自身的路由与构建约定，不适用 uniapp 规范中的页面注册、分包、`y-` / `x-` 组件前缀等条款。
- UI 组件库按各模板自身选型（如 vue-mobile 使用 vant），不适用 uniapp 的 wot-ui 相关约定。

新增 vue 模板专属约定时记录在本文件。

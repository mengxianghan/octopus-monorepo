# @octopus/components

共享组件包（**源码分发，不构建**）。子路径：

- `@octopus/components` — 公共组件
- `@octopus/components/mobile` — 移动端 web（vant）
- `@octopus/components/pc` — PC（antdv-next），如 config-provider
- `@octopus/components/uniapp` — uniapp 组件（container / modal / list / nav-bar / fixed / safe-area）

## 消费要求（tailwind）

组件内使用 tailwind 工具类与 `@octopus/tailwind` 预设 token，**包自身不带 tailwind 配置**，样式由宿主项目的 tailwind 扫描生成。宿主需：

1. tailwind.config 的 `presets` 中使用 `@octopus/tailwind`（语义色、iconify 图标选择器等）
2. `content` 增加包源码路径：
   - web 端：`'../../packages/components/src/{common,pc}/**/*.{vue,ts}'`（移动端消费时换成 `{common,mobile}`）
   - uniapp 端：`'../../packages/components/src/uniapp/**/*.{vue,ts}'`
3. uniapp 端另需 weapp-tailwindcss `jsMatcher` 放行 `@octopus/components`（参照 `templates/uniapp/vite.config.ts`）

## 包内约定

- 组件引用其他组件（含包内兄弟组件与 wot-ui 等第三方组件）必须显式 `import`，不依赖宿主 easycom
- 第三方 UI 库依赖走可选 peerDependencies + devDependencies（catalog）声明
- 只使用 tailwind 标准工具类与 `@octopus/tailwind` 预设 token，不依赖宿主的全局自定义类

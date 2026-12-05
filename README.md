# octopus-monorepo

基于 [Turborepo](https://turborepo.com) + pnpm workspaces 的 monorepo 项目。

## 目录结构

```
.
├── apps/          # 应用（web、admin、server 等）
├── packages/      # 共享包（ui、utils、types 等）
├── package.json   # 根配置与 turbo 脚本
├── pnpm-workspace.yaml
├── turbo.json     # 任务编排（build / dev / lint / test / clean）
└── tsconfig.base.json  # 共享 TS 基础配置，子包用 extends 继承
```

## 常用命令

```bash
pnpm install          # 安装所有 workspace 依赖
pnpm build            # 构建全部包（拓扑排序 + 缓存）
pnpm dev              # 并行启动所有 dev 任务
pnpm lint / test      # 全量 lint / 测试
pnpm clean            # 清理产物和 node_modules

# 只操作某个应用（pnpm app 转发 turbo --filter；省略项目名/命令时交互选择）
pnpm app <项目> dev            # 启动开发，如 pnpm app uniapp dev（uniapp 自动映射 dev:h5）
pnpm app <项目> build [环境]   # 构建，环境默认 test，如 pnpm app vue-mobile build prod
pnpm app <项目> <任务>         # 透传任意任务，如 pnpm app vue-pc type-check
```

## 共享包

| 包 | 说明 |
| --- | --- |
| `@octopus/tailwind` | Tailwind v3 共享预设（语义色 token + 图标选择器） |
| `@octopus/utils` | 共享工具函数；uniapp 专属（cn 增强版、feedback、胶囊/设备信息、mqtt）走 `@octopus/utils/uniapp` 子路径 |
| `@octopus/composables` | 共享 composables（useModal、useResettableRef）；平台相关 API 同名拆分：`@octopus/composables/mobile`（vant 版 useForm/usePagination）、`@octopus/composables/pc`（antdv-next 版） |
| `@octopus/components` | 共享组件（**源码分发，不构建**）；子路径：`@octopus/components`（公共）、`/mobile`、`/pc`（config-provider）、`/uniapp`（container 等无前缀组件，经 uniapp 模板 pages.json easycom custom 显式枚举映射免 import 使用）；消费端需 tailwind content 覆盖包源码（见包 README） |

修改 `packages/*` 源码后需重新构建（模板消费 dist）：`pnpm --filter @octopus/utils build`（`@octopus/components` 为源码分发，无需构建）。

## 代码脚手架

根目录统一提供项目 / 页面 / 组件 / store 生成脚本，同时支持 vue（vue-mobile / vue-pc）与 uniapp 模板：

```bash
pnpm create:project <template> <name>   # 项目（从 templates/<template> 拷贝到 apps/<name>）
pnpm create:page <project> <name>       # 页面（uniapp 生成 <view> 骨架，vue 生成 <div>）
pnpm create:component <project> <name>  # 组件
pnpm create:store <project> <name>      # Pinia store（生成到 src/store/<name>.ts）

# 示例
pnpm create:project uniapp my-app
pnpm create:page uniapp pages/user/index
pnpm create:component vue-mobile components/x-card
pnpm create:store uniapp module/cart

# 省略项目名时交互选择
pnpm create:page pages/user/index
```

项目类型自动识别：依赖中含 `@dcloudio/vite-plugin-uni` 的项目按 uniapp 模板生成，否则按 vue 模板生成；`name` 支持子路径。共享逻辑在 `scripts/utils.ts`。

## 新增一个包

```bash
mkdir -p packages/utils && cd packages/utils
pnpm init
# 在 package.json 中设置 "name": "@octopus/utils"
# 引用其他 workspace 包时使用 "workspace:*" 协议
```

然后在根目录执行 `pnpm install` 链接依赖。

## 依赖版本管理（catalog）

所有第三方依赖版本统一维护在 `pnpm-workspace.yaml` 的 `catalogs` 中，各 package.json 一律用 `catalog:<组名>` 引用，不直写版本号：

| catalog | 收纳范围 |
| --- | --- |
| `catalogs.prod` | 公共 dependencies（web 和 uniapp 都用、版本一致），如 lodash-es、axios |
| `catalogs.dev` | 公共 devDependencies / 全 repo 工具链，如 typescript、tailwindcss、eslint |
| `catalogs.web` | web 侧（h5/pc/packages）独有的依赖 + 版本分裂包的 web 版本，如 vue ^3.5、vite ^8、vant、antdv-next |
| `catalogs.uniapp` | uniapp 侧独有的依赖 + 被 @dcloudio 生态锁定的旧版本，如 vue 3.4.21、vite 5.2.8、@dcloudio 全家 |

规则：

1. 新增依赖先判断是否单侧独有：公共的按 dependencies/devDependencies 进 `prod`/`dev`，单侧独有的进 `web`/`uniapp`
2. 同一依赖全 workspace 只允许一个版本；确需不同版本时（如被上游生态锁定），把该包分别放进 `web` 和 `uniapp` 组各写一个版本
3. **不要让 pnpm 自动生成 `conflicts_*` catalog**——`pnpm add pkg@x.y.z` 与所在组版本冲突时 pnpm 会自动创建 conflicts 条目，发现后应手动改为上述分组方式并删除 conflicts 条目
4. uniapp 的 vue / vite / pinia / vue-tsc / @types/node / @vue/tsconfig 被 @dcloudio 锁死在旧版本，升级 @dcloudio 全家前不要动 `catalogs.uniapp` 中的这些条目


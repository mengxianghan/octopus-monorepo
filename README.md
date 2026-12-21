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
pnpm app <项目> open:mp-<平台> [dev|build]  # 打开或检查已有小程序产物，缺省选择最近生成的 dev/build 产物
pnpm app <项目> <任务>         # 透传任意任务，如 pnpm app vue-pc type-check
```

`open:mp-*` 支持 `mp-weixin`、`mp-alipay`、`mp-baidu`、`mp-toutiao`、`mp-jd`、`mp-kuaishou`、`mp-qq`、`mp-xhs`、`mp-lark`。目前仅微信接入 CLI 自动打开，其他平台校验产物后输出手动导入目录。各平台默认 CLI 路径在 `scripts/open-miniprogram.ts` 的 `MP_PLATFORMS` 中预留，仅配置路径不会启用未实现的自动适配。命令只处理已有产物，不触发编译；微信首次使用需开启「设置 → 安全设置 → 服务端口」，非默认路径可通过 `WECHAT_DEVTOOLS_CLI` 指定。

## 共享包

| 包 | 说明 |
| --- | --- |
| `@octopus/tailwind` | Tailwind v3 共享预设（语义色 token + 图标选择器） |
| `@octopus/utils` | 共享工具函数；uniapp 专属（cn 增强版、feedback、胶囊/设备信息、mqtt）走 `@octopus/utils/uniapp` 子路径 |
| `@octopus/composables` | 共享 composables（useModal、useResettableRef）；平台相关 API 同名拆分：`@octopus/composables/mobile`（vant 版 useForm/usePagination）、`@octopus/composables/pc`（antdv-next 版） |
| `@octopus/components` | 共享组件（**源码分发，不构建**）；子路径：`@octopus/components`（公共）、`/mobile`、`/pc`（config-provider）、`/uniapp`（container 等无前缀组件，经 uniapp 模板 pages.json easycom custom 显式枚举映射免 import 使用）；消费端需 tailwind content 覆盖包源码（见包 README） |

开发模式下模板通过 Vite alias 直连 `@octopus/utils`、`@octopus/composables` 源码，修改即时热更新，无需手动重新构建；生产构建仍消费 `dist`（由 turbo `^build` 自动构建，手动构建可执行 `pnpm --filter @octopus/utils build`）。`@octopus/components` 为源码分发，无需构建。

## 代码脚手架

根目录统一提供项目 / 页面 / 组件 / store 生成脚本，同时支持 vue（vue-mobile / vue-pc）与 uniapp 模板：

```bash
pnpm create:project <template> <name>                  # 项目（从 templates/<template> 拷贝到 apps/<name>）
pnpm create:package <name> [description] [--tsdown|--vite] [--example|--no-example]  # 共享包（packages/<name>，构建方式与示例页交互选择）
pnpm create:page <project> <path>                      # 页面（uniapp 生成 <view> 骨架，vue 生成 <div>）
pnpm create:component <project> <name> [--functional]  # 组件
pnpm create:store <project> <path> [name]              # Pinia store

# 示例
pnpm create:project uniapp my-app
pnpm create:page uniapp pages/user/index
pnpm create:component uniapp components/x-card
pnpm create:component vue-pc components/user-card --functional
pnpm create:store uniapp store/cart

# 省略项目名时交互选择
pnpm create:page pages/user/index
```

**组件**：

- 项目内组件：uniapp 模板生成两文件（`common.ts` + `.vue`），vue 模板生成三文件（`index.ts` + `common.ts` + `.vue`）。
- 共享包组件：项目名传 `components`，名称以端目录开头——`pnpm create:component components pc/user-card` → `packages/components/src/pc/user-card/`；端目录（`pc` / `mobile` / `uniapp`）决定组件类型，生成后自动登记端桶文件 `src/<端>/index.ts`。
- vue 组件的函数式 API 是创建期选项：`--functional`（或 `-f`）追加 `functional.ts` 并以 `Object.assign` 挂载静态方法（`Xxx.confirm()` / `Xxx.useXxx()`）；`--no-functional` 跳过；缺省交互询问（默认否）。

**Store**（`path` 相对 `src/`，始终决定落盘位置 `src/<path>.ts`）：

- 单参数：路径末段即 store 名——`pnpm create:store uniapp store/cart` → `src/store/cart.ts`（`useCartStore` / id `'cart'`）。
- 第二参数显式覆盖 store 名（不影响落盘位置）——`pnpm create:store demo pages/login user` → `src/pages/login.ts`（`useUserStore` / id `'user'`）。

**通用行为**：

- 项目类型自动识别：依赖中含 `@dcloudio/uni-*` 的项目按 uniapp 模板生成，否则按 vue 模板生成；`name` / `path` 支持子路径。
- 目标已存在时交互询问是否覆盖（确认后目录型目标先清空再生成，保留 `node_modules`）。
- 生成后自动执行 `eslint --fix`。共享逻辑在 `scripts/utils.ts`。

## 新增一个包

用脚手架生成空共享包（均为 esm + cjs 双格式，产物扩展名 `.mjs` / `.cjs`，与 `packages/composables` 一致）：

```bash
pnpm create:package <name> [description] [--tsdown | --vite] [--example | --no-example]
```

构建方式创建时交互选择（缺省 tsdown），也可用标志直接指定：

| 预设 | 构建 | dts |
| --- | --- | --- |
| `tsdown`（默认） | `tsdown`（与 `packages/utils`、`packages/vite` 同款配置） | tsdown 生成（`.d.mts` / `.d.cts`） |
| `vite` | vite lib 模式（`vite.config.ts`） | `tsc --emitDeclarationOnly` 生成（单份 `.d.ts`，import/require 共用） |

**example 示例页是创建期选项**（交互询问，默认否；`--example` / `--no-example` 直接指定）：生成 `example/`（`index.html` + 入口，直接引用包源码、不参与构建产物）与 `"example": "vite example"` 脚本，以 `example/` 为根启动 vite dev server 预览——tsdown 没有 dev server 能力，示例页伺服统一由 vite 承担，与构建器选择无关（tsdown 预设仅在生成 example 时才引入 vite 依赖）。

生成内容：`package.json`（exports 双格式映射 + `dev`/`build` 脚本，依赖走 catalog）、构建配置（`tsdown.config.ts` 或 `vite.config.ts`）、`tsconfig.json`、`src/index.ts`（选择 example 时另含 `example/` 示例页）。新增子路径导出时在构建配置的入口与 `package.json` 的 `exports` 同步追加。通过 `create:package` 新建的共享包默认仍按 `dist` 消费；如需享受开发模式直连源码，需同步在对应模板的 `vite.config.ts`（`workspaceSourceAlias`）与 `tsconfig`（`paths`）中登记映射。

生成后：

```bash
pnpm install                                # 链接 workspace 依赖
# 消费方 package.json 添加 "@octopus/<name>": "workspace:*"（引用其他 workspace 包一律用 workspace:* 协议）
pnpm --filter @octopus/<name> build         # 构建产物（生产构建消费 dist；utils/composables 开发模式直连源码）
```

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


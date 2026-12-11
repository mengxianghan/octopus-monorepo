# 云开发分层规范

本文件约定**依赖微信云开发**（云数据库 / 云函数 / 云存储）的应用的数据访问分层。已落地参考：yiheng monorepo 的 `apps/manage`、`apps/songguo`、`apps/mengchongshizi`。全仓库通用规范见 `common-conventions.md`，各应用细节见各自 `CLAUDE.md`。

## 分层链路

```
页面 → store（状态层）→ apis（接口出口）→ service（数据实现）→ utils/http（传输通道）
```

### service 层（`src/service/`，单数）

- **全部数据实现收口于此**：云数据库直读、云函数调用（callCloud）、云存储上传/下载、`ensureLogin`、数据整形（如剔除 `_id` / `_openid` 系统字段）、入参适配与默认值。
- 一模块一文件（`service/board.ts`），**不设桶文件**，由 apis 层按模块直接 import。
- 目录名统一单数 `service/`（不用 `services/`）。

### apis 层（`src/apis/`）

- **只做接口出口，零实现**：单文件为**具名 re-export**——`export { addBoard, fetchBoards } from '@/service/board'`；不用 `export *`、不写委托包装函数。
- 可用**别名**对齐既有调用 key（如 `export { createAccount as create } from '@/service/account'`），重构实现时消费方无感。
- `index.ts` 以 `import * as` 把各模块聚合成 `apis` 命名空间导出。
- 价值：后续接入自建服务（HTTP 后端）时只替换本层出口来源，store / 页面完全无感。

### 消费方

- 页面 / 组件 / store 统一 `import { apis } from '@/apis'`，以 `apis.<模块>.<接口>` 调用。
- **禁止**直引 `@/service/*`，**禁止**绕过 apis 直调 `utils/http` 的 cloud / db 通道。

## 配套约定

- **常量归 constants**：云环境 key、集合名等环境/配置类常量放 `src/constants/`，不从 apis 出口。
- **类型归 types**：业务类型放 `src/types/` 按实体一文件，消费方深路径 `import type from '@/types/<实体>'`，不建桶文件；apis / service 不做类型转出口。详见 `common-conventions.md`「类型定义」。
- **入参收单个对象**：接口入参用 `XxxPayload`（写库请求体）/ `XxxParams`（查询/操作参数）单个对象；散参适配、默认值填充一律下沉 service，apis 不写逻辑。
- **字段命名不转换**：云数据库文档字段 snake_case，应用层类型沿用同一套字段名，不做 camelCase ↔ snake_case 转换层。
- **store 只做状态层**：状态 + debounce 等，不弹 toast、不跳路由、不直调 service。

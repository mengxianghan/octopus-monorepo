import { execSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'
import { consola } from 'consola'
import fse from 'fs-extra'
import { kebabCase } from 'lodash-es'
import { confirmOverwrite } from './utils'

const ROOT_DIR = path.resolve(import.meta.dirname, '..')

type Builder = 'tsdown' | 'vite'

/**
 * 共享包脚手架（根目录执行）：
 *   pnpm create:package <name> [description] [--tsdown | --vite] [--example | --no-example]
 *   - name：包名（kebab-case），生成 packages/<name>，包名 @octopus/<name>
 *   - description：可选包描述
 *   - --tsdown / --vite：构建方式，缺省时交互选择（默认 tsdown）
 *   - --example / --no-example：是否生成 example/ 示例页，缺省时交互询问（默认否）
 * 构建预设（均为 esm + cjs 双格式，产物扩展名 .mjs / .cjs，与 packages/composables 一致）：
 *   - tsdown：dts 由 tsdown 生成（.d.mts / .d.cts）
 *   - vite：lib 模式构建，dts 由 tsc --emitDeclarationOnly 生成（单份 .d.ts）
 * example/ 示例页：pnpm example 以 example/ 为根启动 vite dev server 预览
 * （tsdown 无 dev server 能力，example 的伺服统一由 vite 承担，与构建器选择无关）
 */

async function execute() {
  const argv = process.argv.slice(2)
  const positionArgs = argv.filter(a => !a.startsWith('-'))

  const name = positionArgs[0] || await consola.prompt('请输入包名：', {
    placeholder: '建议使用小写，多个单词用短横线连接',
  })

  if (!name) {
    consola.error('请提供包名')
    return
  }

  const builder: Builder | undefined = argv.includes('--vite')
    ? 'vite'
    : argv.includes('--tsdown')
      ? 'tsdown'
      : await consola.prompt('请选择构建方式：', {
          type: 'select',
          options: [
            { label: 'tsdown（默认，dts 由 tsdown 生成）', value: 'tsdown' },
            { label: 'vite（lib 模式，dts 由 tsc 生成）', value: 'vite' },
          ],
        })

  if (!builder) {
    consola.error('请选择构建方式')
    return
  }

  // 是否生成 example 示例页：命令行标志优先，缺省交互询问（默认否）
  const withExample = argv.includes('--example')
    || (!argv.includes('--no-example') && await consola.prompt('是否生成 example 示例页（vite dev server 预览，需引入 vite 依赖）？', {
      type: 'confirm',
      initial: false,
    }))

  const kebab = kebabCase(name)
  const description = positionArgs[1] || ''
  const relDir = `packages/${kebab}`
  const dirPath = path.join(ROOT_DIR, relDir)

  if (!await confirmOverwrite(relDir, dirPath, { dir: true }))
    return

  fse.ensureDirSync(dirPath)

  // dts 产物：tsdown 双份（.d.mts/.d.cts），vite 单份（.d.ts，import/require 共用）
  const dts = builder === 'tsdown'
    ? { import: './dist/index.d.mts', require: './dist/index.d.cts', top: './dist/index.d.mts' }
    : { import: './dist/index.d.ts', require: './dist/index.d.ts', top: './dist/index.d.ts' }

  // package.json（exports 双格式映射与 dist 产物一一对应；新增子路径导出时同步追加）
  fse.outputFileSync(
    `${dirPath}/package.json`,
    `${JSON.stringify({
      name: `@octopus/${kebab}`,
      type: 'module',
      version: '1.0.0',
      description,
      author: '',
      license: 'ISC',
      keywords: [],
      exports: {
        '.': {
          import: { types: dts.import, default: './dist/index.mjs' },
          require: { types: dts.require, default: './dist/index.cjs' },
        },
      },
      main: 'dist/index.cjs',
      module: 'dist/index.mjs',
      types: dts.top,
      files: ['dist'],
      scripts: {
        dev: builder === 'tsdown' ? 'tsdown --watch' : 'vite build --watch',
        build: builder === 'tsdown'
          ? 'tsdown'
          : 'vite build && tsc --emitDeclarationOnly --declaration --noEmit false --rootDir src --outDir dist',
        ...(withExample ? { example: 'vite example' } : {}),
      },
      devDependencies: {
        ...(builder === 'tsdown' ? { tsdown: 'catalog:dev' } : {}),
        typescript: 'catalog:dev',
        // vite：vite 预设的构建器；tsdown 预设仅在生成 example 时引入（示例页 dev server，构建仍走 tsdown）
        ...(builder === 'vite' || withExample ? { vite: 'catalog:web' } : {}),
      },
    }, null, 2)}\n`,
    'utf8',
  )

  if (builder === 'tsdown') {
    // tsdown.config.ts
    fse.outputFileSync(
      `${dirPath}/tsdown.config.ts`,
      `import process from 'node:process'
import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    // 按类别追加子路径入口（如 'uniapp/index': 'src/uniapp/index.ts'），并同步 package.json exports
    'index': 'src/index.ts',
  },
  outDir: './dist',
  // watch 模式不清空 dist，避免与并行启动的 vite 依赖扫描产生竞态；正式 build 仍全量清理
  clean: !process.argv.includes('--watch'),
  minify: false,
  sourcemap: true,
  format: ['esm', 'cjs'],
  dts: true,
  tsconfig: './tsconfig.json',
})
`,
      'utf8',
    )
  }
  else {
    // vite.config.ts（lib 模式；fileName 固定扩展名，与 exports 映射一一对应）
    fse.outputFileSync(
      `${dirPath}/vite.config.ts`,
      `import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      // 按类别追加子路径入口时改用 rollupOptions.input 多入口，并同步 package.json exports
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      formats: ['es', 'cjs'],
      fileName: format => (format === 'es' ? 'index.mjs' : 'index.cjs'),
    },
    minify: false,
    sourcemap: true,
  },
})
`,
      'utf8',
    )
  }

  // example/（可选）：示例页，pnpm example 以 example/ 为根启动 vite dev server 预览
  // （dev server 与构建器无关，tsdown 预设的构建仍走 tsdown；引用包源码走相对路径，vite 自动经 /@fs 伺服）
  if (withExample) {
    fse.outputFileSync(
      `${dirPath}/example/index.html`,
      `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>@octopus/${kebab} example</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/index.ts"></script>
  </body>
</html>
`,
      'utf8',
    )

    fse.outputFileSync(
      `${dirPath}/example/index.ts`,
      `// example 入口：直接引用包源码（不进 tsconfig include，不参与 dts 构建）
import * as lib from '../src'

document.querySelector<HTMLDivElement>('#app')!.innerHTML = \`
  <h1>@octopus/${kebab}</h1>
  <pre>exports: \${JSON.stringify(Object.keys(lib), null, 2)}</pre>
\`
`,
      'utf8',
    )
  }

  // tsconfig.json（以 packages/vite 为基准；去掉 ignoreDeprecations '6.0'——vite 预设的 dts 走原生 tsc（TS 5.x），该值仅 6.x 有效）
  fse.outputFileSync(
    `${dirPath}/tsconfig.json`,
    `${JSON.stringify({
      compilerOptions: {
        target: 'ESNext',
        lib: ['ESNext', 'DOM'],
        moduleDetection: 'force',
        module: 'ESNext',
        moduleResolution: 'bundler',
        strict: true,
        noEmit: true,
        isolatedModules: true,
        skipLibCheck: true,
      },
      include: ['src/**/*'],
    }, null, 2)}\n`,
    'utf8',
  )

  // src/index.ts
  fse.outputFileSync(
    `${dirPath}/src/index.ts`,
    `export {}\n`,
    'utf8',
  )

  consola.start(`正在创建 ${relDir}（${builder}）`)

  execSync(`pnpm exec eslint "${relDir}" --fix`, { cwd: ROOT_DIR, stdio: 'inherit' })

  consola.success(`创建完成 ${relDir}`)
  consola.info(`下一步：
  1. pnpm install                        # 链接 workspace 依赖
  2. 消费方 package.json 添加 "@octopus/${kebab}": "workspace:*"
  3. pnpm --filter @octopus/${kebab} build   # 构建产物（模板消费 dist）`)
}

execute()

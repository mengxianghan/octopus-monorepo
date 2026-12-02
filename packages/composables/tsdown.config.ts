import process from 'node:process'
import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    'index': 'src/common/index.ts',
    'mobile/index': 'src/mobile/index.ts',
    'pc/index': 'src/pc/index.ts',
    'uniapp/index': 'src/uniapp/index.ts',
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

import process from 'node:process'
import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    // 按类别子路径导出（@octopus/vite/resolver）；未来追加 'config/index'、'plugin/index'
    'resolver/index': 'src/resolver/index.ts',
  },
  outDir: './dist',
  // watch 模式不清空 dist，避免与并行启动的 vite 依赖扫描产生竞态；正式 build 仍全量清理
  clean: !process.argv.includes('--watch'),
  minify: false,
  // 双格式输出：jiti 加载 .ts config 时走 require 分支（cjs），.js/.mjs config 走 import（esm）
  splitting: false,
  sourcemap: true,
  format: ['esm', 'cjs'],
  dts: true,
  tsconfig: './tsconfig.json',
})

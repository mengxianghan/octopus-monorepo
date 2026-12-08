import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  outDir: 'dist',
  clean: true,
  fixedExtension: false,
  minify: false,
  // 双格式输出：jiti 加载 .ts config 时走 require 分支（cjs），.js/.mjs config 走 import（esm）
  splitting: false,
  sourcemap: true,
  format: ['esm', 'cjs'],
  dts: true,
  tsconfig: './tsconfig.json',
})

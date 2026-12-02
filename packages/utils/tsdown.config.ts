import process from 'node:process'
import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    'index': 'src/common/index.ts',
    'uniapp/index': 'src/uniapp/index.ts',
    // mqtt 独立子路径导出（@octopus/utils/uniapp/mqtt）：vendored mqtt.min.cjs 体积大，
    // 不进桶文件，避免未使用的消费方被打包（uni mp 构建摇树不可靠，靠模块边界隔离）
    'uniapp/mqtt': 'src/uniapp/mqtt.ts',
  },
  outDir: './dist',
  // watch 模式不清空 dist，避免与并行启动的 vite 依赖扫描产生竞态；正式 build 仍全量清理
  clean: !process.argv.includes('--watch'),
  minify: false,
  // 面向浏览器/小程序运行时（mqtt.min.cjs 的动态 require 兜底不能引入 node:module）
  platform: 'browser',
  sourcemap: true,
  format: ['esm', 'cjs'],
  dts: true,
  tsconfig: './tsconfig.json',
})

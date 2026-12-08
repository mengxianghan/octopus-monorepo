import { defineConfig } from 'tsdown'
import vue from 'unplugin-vue/rolldown'

export default defineConfig({
  entry: ['src/common/index.ts', 'src/web/index.ts', 'src/pc/index.ts', 'src/mobile/index.ts'],
  outDir: 'dist',
  clean: true,
  fixedExtension: false,
  minify: false,
  splitting: true,
  sourcemap: true,
  format: ['esm'],
  // JS 保留对提取出的 style.css 的 import，宿主应用自动引入组件样式
  css: {
    inject: true,
  },
  plugins: [
    vue(),
  ],
  dts: {
    tsc: {
      vue: true,
    },
  },
  tsconfig: './tsconfig.json',
})

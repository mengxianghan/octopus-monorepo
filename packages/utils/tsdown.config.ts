import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    'index': 'src/common/index.ts',
    'uniapp/index': 'src/uniapp/index.ts',
    // mqtt 独立子路径导出（@yiheng/utils/uniapp/mqtt）：vendored mqtt.min.cjs 体积大，
    // 不进桶文件，避免未使用的消费方被打包（uni mp 构建摇树不可靠，靠模块边界隔离）
    'uniapp/mqtt': 'src/uniapp/mqtt.ts',
  },
  outDir: 'dist',
  clean: true,
  fixedExtension: false,
  minify: false,
  sourcemap: true,
  format: ['esm'],
  dts: true,
  tsconfig: './tsconfig.json',
})

import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts', 'src/common/index.ts'],
  outDir: 'dist',
  clean: true,
  fixedExtension: false,
  minify: false,
  splitting: true,
  sourcemap: true,
  format: ['esm'],
  dts: true,
  tsconfig: './tsconfig.json',
})

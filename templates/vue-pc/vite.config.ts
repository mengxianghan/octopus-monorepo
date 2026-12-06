import type { PluginOption } from 'vite'
import path from 'node:path'
import process from 'node:process'
import url from 'node:url'
import { AntdvNextResolver } from '@antdv-next/auto-import-resolver'
import { OctopusComponentResolver } from '@octopus/vite/resolver'
import vue from '@vitejs/plugin-vue'
import { visualizer } from 'rollup-plugin-visualizer'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'
import Layouts from 'vite-plugin-vue-layouts-next'
import { getPascalCaseRouteName, VueRouterAutoImports } from 'vue-router/unplugin'
import VueRouter from 'vue-router/vite'

const __filename = url.fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  return {
    plugins: [
      VueRouter({
        dts: 'src/types/typed-router.d.ts',
        routesFolder: [
          {
            src: 'src/pages',
          },
        ],
        exclude: ['**/components/**'],
        getRouteName: routeNode => getPascalCaseRouteName(routeNode),
      }),
      vue(),
      Layouts({
        layoutsDirs: 'src/layouts',
        defaultLayout: 'default',
      }),
      AutoImport({
        dts: 'src/types/auto-imports.d.ts',
        resolvers: [
          OctopusComponentResolver(),
        ],
        imports: [
          'vue',
          'pinia',
          VueRouterAutoImports,
        ],
      }),
      Components({
        dirs: [],
        dts: 'src/types/auto-components.d.ts',
        resolvers: [
          AntdvNextResolver(),
          OctopusComponentResolver(),
        ],
      }),
      process.env.npm_lifecycle_event === 'report' && visualizer({
        filename: './node_modules/.cache/visualizer/stats.html',
        open: true,
        gzipSize: true,
        brotliSize: true,
      }),
    ].filter(Boolean) as PluginOption[],
    server: {
      host: '0.0.0.0',
      proxy: {
        '/api_basic': {
          target: '/',
          changeOrigin: true,
          rewrite: (path: string) => path.replace('/api_basic', ''),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    build: {
      chunkSizeWarningLimit: 1000,
      sourcemap: mode === 'development',
      manualChunks: {
        axios: ['axios'],
      },
    },
  }
})

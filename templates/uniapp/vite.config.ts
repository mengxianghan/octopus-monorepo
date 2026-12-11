import uni from '@dcloudio/vite-plugin-uni'
import uniLayouts from '@uni-helper/vite-plugin-uni-layouts'
import autoprefixer from 'autoprefixer'
import tailwindcss from 'tailwindcss'
import { defineConfig } from 'vite'
import { UnifiedViteWeappTailwindcssPlugin } from 'weapp-tailwindcss/vite'

// https://vitejs.dev/config/
export default () => {
  return defineConfig({
    plugins: [
      uniLayouts(),
      uni(),
      UnifiedViteWeappTailwindcssPlugin({
        // 默认 jsMatcher 会排除 node_modules，@octopus/components 以 workspace 包形式
        // 被 uni 按 node_modules 依赖编译，需要放行以转义其中的 tailwind 类名
        jsMatcher: (file: string) => {
          if (file.includes('node_modules') && !file.includes('@octopus/components'))
            return false
          return /.+\.[cm]?js?$/.test(file)
        },
      }),
    ],
    resolve: {
      // uni 强制 preserveSymlinks:true，workspace 包 @octopus/utils 会被模板与
      // @octopus/components 两个解析根解析成两个模块实例（tailwind-merge/clsx 随之双份）；
      // dedupe 强制从项目根解析统一为单实例（vite 对子路径导入同样生效），vue 同步去重避免 composables 内生命周期失效
      dedupe: ['@octopus/utils', '@octopus/composables', 'vue'],
    },
    css: {
      postcss: {
        plugins: [
          autoprefixer(),
          tailwindcss(),
        ],
      },
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
          silenceDeprecations: ['legacy-js-api'],
        },
      },
    },
    server: {
      host: '0.0.0.0',
    },
  })
}

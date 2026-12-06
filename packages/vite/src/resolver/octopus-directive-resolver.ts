import type { ComponentResolver } from 'unplugin-vue-components'
import { kebabCase } from 'unplugin-vue-components'

export interface OctopusDirectiveResolverOptions {
  /** 指令所在目录的导入路径，默认 '@/directives' */
  path?: string
}

/**
 * 本地指令解析器：v-xxx（v-copy）→ @/directives/<kebab> 自动导入
 * 目录扫描不覆盖指令，本地指令免 import 只有 resolver 这一条通道
 */
export function OctopusDirectiveResolver(options: OctopusDirectiveResolverOptions = {}): ComponentResolver {
  const { path = '@/directives' } = options

  return {
    type: 'directive',
    resolve: (directiveName: string) => {
      return {
        name: `v${directiveName}`,
        as: `v${directiveName}`,
        from: `${path}/${kebabCase(directiveName)}`,
      }
    },
  }
}

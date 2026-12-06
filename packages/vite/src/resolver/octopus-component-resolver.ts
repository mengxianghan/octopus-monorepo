import type { ComponentResolver } from 'unplugin-vue-components'
import { kebabCase } from 'unplugin-vue-components'

export interface OctopusComponentResolverOptions {
  /** 全局组件标签前缀，默认 'X'（<XUserCard> → @/components/user-card） */
  prefix?: string
  /** 组件所在目录的导入路径，默认 '@/components' */
  path?: string
}

/**
 * 全局组件解析器：X 前缀标签（<XUserCard>）→ @/components/<kebab> 自动导入
 * 文件/目录命名不带前缀，前缀只在标签上（见 .claude/rules/vue-conventions.md「注册与使用」）
 */
export function OctopusComponentResolver(options: OctopusComponentResolverOptions = {}): ComponentResolver {
  const { prefix = 'X', path = '@/components' } = options

  return {
    type: 'component',
    resolve: (componentName: string) => {
      if (componentName.startsWith(prefix)) {
        const name = componentName.slice(prefix.length)

        return {
          name,
          as: componentName,
          from: `${path}/${kebabCase(name)}`,
        }
      }
    },
  }
}

import antfu from '@antfu/eslint-config'

export default antfu({
  ignores: [
    '**/node_modules/**',
    '**/dist/**',
    '**/.turbo/**',
    '**/.tmp/**',
    '**/src/env.d.ts',
    'templates/uniapp/scripts/*.key',
    'templates/uniapp/src/static/',
  ],
  stylistic: {
    indent: 2,
    quotes: 'single',
  },
  formatters: {
    css: true,
    prettierOptions: {
      tabWidth: 2,
      singleQuote: true,
      trailingComma: 'all',
      semi: false,
      printWidth: 200,
    },
  },
  vue: true,
  typescript: true,
  rules: {
    'vue/max-attributes-per-line': [
      'error',
      { singleline: { max: 1 }, multiline: { max: 1 } },
    ],
    'regexp/no-unused-capturing-group': 'off',
    'ts/no-unsafe-function-type': 'off',
    'no-new': 'off',
  },
}, {
  files: ['pnpm-workspace.yaml'],
  rules: {
    // catalog 设计允许同一包在 web / uniapp 组各存一个版本
    'pnpm/yaml-no-duplicate-catalog-item': 'off',
    // 不采用 antfu 预设强制的 pnpm settings（trustPolicy / shellEmulator 等）
    'pnpm/yaml-enforce-settings': 'off',
  },
}, {
  // uniapp 侧（小程序端）自定义事件名一律 kebab-case，见 .claude/rules/uniapp-conventions.md
  files: ['templates/uniapp/**/*.vue', 'packages/components/src/uniapp/**/*.vue'],
  rules: {
    'vue/custom-event-name-casing': 'off',
  },
})

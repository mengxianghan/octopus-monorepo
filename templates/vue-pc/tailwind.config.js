import octopusPreset from '@octopus/tailwind'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx,vue}',
    // @octopus/components 包内组件（源码分发，需扫描以生成对应工具类）
    '../../packages/components/src/{common,pc}/**/*.{vue,ts}',
  ],
  presets: [octopusPreset],
}

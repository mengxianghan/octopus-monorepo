import octopusPreset from '@octopus/tailwind'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts}',
  ],
  presets: [octopusPreset],
  plugins: [],
}

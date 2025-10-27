import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import { defineConfig } from 'eslint/config'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    ignores: ['.next/**', 'out/**', 'build/**', 'next-env.d.ts'],
    extends: ['prettier'], // <-- add this
    plugins: ['prettier'], // optional if you want "prettier/prettier" rule
    rules: {
      'prettier/prettier': 'warn', // or "error"
    },
  },
])

export default eslintConfig

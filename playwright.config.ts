import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:' + (process.env.PORT ?? '4173')

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  workers: 2,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  webServer: {
    command: 'node scripts/serve.mjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})

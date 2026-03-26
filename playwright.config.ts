import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  expect: { timeout: 10000 },
  retries: 0,
  workers: 1,  // Electron tests must be serial
  reporter: 'list',
})

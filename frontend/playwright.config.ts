import { defineConfig } from '@playwright/test'

// E2E tests open the real website in Chrome and click like a customer.
// The backend must be running first (docker compose up -d in online-shop).
export default defineConfig({
  testDir: './e2e', // where the E2E tests are
  use: {
    baseURL: 'http://localhost:5173', // the address of the website
    channel: 'chrome', // use the Chrome on this computer
  },
  // Start the website, or use it if it is already running
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
})

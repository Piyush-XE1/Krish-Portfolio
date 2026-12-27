import { defineConfig, devices } from '@playwright/test';

const base = (process.env.BASE_PATH || '').replace(/\/$/, '');
const executablePath = process.env.CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:4321${base}/`,
    launchOptions: { executablePath },
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'npm run preview -- --port 4321',
    url: `http://localhost:4321${base}/`,
    reuseExistingServer: !process.env.CI,
  },
});

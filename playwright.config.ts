import { defineConfig, devices } from '@playwright/test';
import { ADMIN_STATE, BASE_URL } from './utils/env';

const isCI = !!process.env.CI;
const browser = (device: string) => ({
  testDir: './tests/ui',
  use: { ...devices[device], storageState: ADMIN_STATE },
  dependencies: ['setup'],
});

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  // CI writes blob reports, which the pipeline merges into one HTML report.
  reporter: isCI
    ? [['github'], ['blob'], ['./reporters/summary-reporter.ts']]
    : [['list'], ['html', { open: 'never' }], ['./reporters/summary-reporter.ts']],

  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // Start the bundled CRM app unless tests point at another environment.
  webServer: process.env.BASE_URL
    ? undefined
    : { command: 'npm start', url: BASE_URL, reuseExistingServer: !isCI },

  projects: [
    { name: 'api', testDir: './tests/api' },
    { name: 'setup', testDir: './tests/setup', testMatch: /.*\.setup\.ts/ },
    { name: 'chromium', ...browser('Desktop Chrome') },
    { name: 'firefox', ...browser('Desktop Firefox') },
    { name: 'webkit', ...browser('Desktop Safari') },
  ],
});

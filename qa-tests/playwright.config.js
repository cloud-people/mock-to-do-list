const { defineConfig } = require('@playwright/test');
 
module.exports = defineConfig({
 
    globalSetup: './globalSetup.js',
 
    testDir: './tests',
 
    reporter: 'html',
 
    workers: 1,
 
    retries: process.env.CI ? 2 : 1,
 
    timeout: 30000,
 
    expect: {
        timeout: 5000
    },
 
    use: {
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'on-first-retry'
    },
 
    projects: [
 
        {
            name: 'API Tests',
            testMatch: '**/api/*.spec.js',
            use: {
                baseURL: 'http://localhost:3000'
            }
        },
 
        {
            name: 'UI Tests',
            testMatch: '**/e2e/*.spec.js',
            // Removed `dependencies: ['API Tests']` — that caused Playwright
            // to run e2e tests inside the API project context (no browser),
            // which skipped every test that used the `page` fixture.
            use: {
                baseURL: 'http://localhost:4200'
            }
        }
 
    ]
 
});
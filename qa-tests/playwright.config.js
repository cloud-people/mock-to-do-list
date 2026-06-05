const { defineConfig } = require('@playwright/test');


module.exports = defineConfig({

  globalSetup:'./globalSetup.js',

  testDir: './tests',

  reporter: 'html',



  use: {

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',

    trace: 'on-first-retry'

  },


  projects: [


    {
      name: 'UI Tests',

      testMatch: '**/e2e/*.spec.js',

      use: {

        baseURL: 'http://localhost:4200'

      }

    },


    {
      name: 'API Tests',

      testMatch: '**/api/*.spec.js',

      use: {

        baseURL: 'http://localhost:3000'

      }

    }


  ]

});
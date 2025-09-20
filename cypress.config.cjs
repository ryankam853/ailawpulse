const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3001', // 根據實際前端啟動端口調整
    supportFile: false,
    specPattern: 'cypress/e2e/**/*.cy.{js,ts}'
  },
}); 
import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173",
    specPattern: ["tests/behavioral/**/*.cy.js", "tests/unit/**/*.cy.js"],
    supportFile: false,
    // Timeout for each test (in milliseconds)
    // Tests will fail if they take longer than this
    defaultCommandTimeout: 5000,

    // Requests timeout
    requestTimeout: 5000,

    // Set up the test environment
    setupNodeEvents(on, config) {
      // You can add event listeners here if needed
    },
  },

  // Configuration for component testing (if needed later)
  component: {
    devServer: {
      framework: "react",
      bundler: "vite",
    },
  },
});

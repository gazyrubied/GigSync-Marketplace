/**
 * VITEST CONFIGURATION
 * This file tells Vitest how to run your unit tests.
 */

import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    // Use the jsdom environment to test React components
    environment: "jsdom",

    setupFiles: ["./tests/setup.js"],

    include: ["tests/**/*.{test,spec}.{js,jsx,ts,tsx}"],

    exclude: ["node_modules", "dist"],
  },
});

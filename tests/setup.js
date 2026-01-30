/**
 * VITEST SETUP FILE
 * This file runs before all tests and sets up the test environment.
 */

import { expect, afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Optional: Add any global test configuration here
// For example: Mock global objects, set up test database, etc.

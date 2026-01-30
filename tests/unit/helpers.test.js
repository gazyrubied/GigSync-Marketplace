import { describe, it, expect } from "vitest";
import { add, validateEmail, isEmpty } from "../../src/utils/helpers";

// TEST SUITE 1: add() function
describe("add()", () => {
  it("should add two positive numbers correctly", () => {
    expect(add(5, 3)).toBe(8);
  });

  it("should handle edge cases like zero and negative numbers", () => {
    expect(add(10, 0)).toBe(10);
    expect(add(-5, 3)).toBe(-2);
  });
});

// TEST SUITE 2: validateEmail() function
describe("validateEmail()", () => {
  it("should return true for valid emails", () => {
    expect(validateEmail("user@example.com")).toBe(true);
  });

  it("should return false for invalid email formats", () => {
    expect(validateEmail("userexample.com")).toBe(false);
    expect(validateEmail("")).toBe(false);
  });
});

// TEST SUITE 3: isEmpty() function
describe("isEmpty()", () => {
  it("should return true for empty or whitespace-only strings", () => {
    expect(isEmpty("")).toBe(true);
    expect(isEmpty("   ")).toBe(true);
  });

  it("should return false for non-empty strings and non-string inputs", () => {
    expect(isEmpty("hello")).toBe(false);
    expect(isEmpty(null)).toBe(false);
  });
});

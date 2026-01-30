/**
 * DUMMY UTILITY FUNCTIONS FOR UNIT TESTING
 */

// Function 1: add() - Adds two numbers
export function add(a, b) {
  return a + b;
}

// Function 2: validateEmail() - Checks if email format is valid
export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Function 3: isEmpty() - Checks if string is empty or only whitespace
export function isEmpty(str) {
  if (typeof str !== "string") {
    return false;
  }
  return str.trim() === "";
}

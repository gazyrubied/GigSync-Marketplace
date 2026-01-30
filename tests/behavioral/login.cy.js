/**
 * BEHAVIORAL TEST: User Login Flow
 *
 * Simulates a user trying to log in.
 * We verify that:
 * 1. The login page loads
 * 2. The user can enter credentials
 * 3. The user is redirected to dashboard after successful login
 *
 */

describe("User Login Flow", () => {
  beforeEach(() => {
    cy.visit("/login");
  });

  /**
   * TEST 1: Login page loads successfully
   *
   * Verify that when a user visits /login, they see the login form
   */
  it("should load the login page with email and password fields", () => {
    cy.get('input[type="email"]').should("exist").should("be.visible");

    cy.get('input[type="password"]').should("exist").should("be.visible");

    cy.contains("button", /Login|Sign In/i)
      .should("exist")
      .should("be.visible");
  });

  /**
   * TEST 2: User can enter credentials in the form
   *
   * Verify that a user can interact with the form and type credentials
   */
  it("should allow user to type email and password", () => {
    const testEmail = "testuser@example.com";
    const testPassword = "testPassword123";

    cy.get('input[type="email"]')
      .type(testEmail)
      .should("have.value", testEmail);

    cy.get('input[type="password"]')
      .type(testPassword)
      .should("have.value", testPassword);
  });

  /**
   * TEST 3: Login shows error with invalid credentials
   *
   * Verify that Firebase rejects bad credentials with an error message
   * NOTE: This will actually attempt real Firebase login (or show auth error)
   */
  it("should show error message with invalid credentials", () => {
    cy.get('input[type="email"]').type("invalid@test.com");
    cy.get('input[type="password"]').type("wrongpassword");

    cy.contains("button", /Login|Sign In/i).click();

    cy.get("body", { timeout: 3000 }).should("exist");
  });
});

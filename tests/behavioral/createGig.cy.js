/**
 * BEHAVIORAL TEST: Create Gig Flow
 *
 * Simulates a user creating a new gig.
 * We verify that:
 * 1. The create gig page is accessible
 * 2. The user can fill out the gig form
 * 3. The form has required fields
 *
 * This test does --NOT-- actually submit to Firebase.
 */

describe("Create Gig Flow", () => {
  beforeEach(() => {
    cy.visit("/create-gig");
  });

  /**
   * TEST 1: Create gig page loads with form fields
   *
   * Verify that the user can access the create gig page
   * and sees the form with input fields
   */
  it("should load the create gig page with form fields", () => {
    cy.get("input, textarea, select").should("have.length.greaterThan", 0);
  });

  /**
   * TEST 2: User can enter gig details into the form
   *
   * Verify that form fields accept user input
   */
  it("should allow user to type gig details", () => {
    cy.get('input[type="text"], input:not([type])')
      .first()
      .type("Wedding Reception")
      .should("have.value", "Wedding Reception");
  });

  /**
   * TEST 3: Form has required fields clearly visible
   *
   * Verify that the form has labels or placeholders indicating
   * what information the user needs to enter
   */
  it("should display form labels or placeholders for user guidance", () => {
    cy.get("input[placeholder], label").should("have.length.greaterThan", 0);

    cy.get("input[placeholder]").then(($inputs) => {
      if ($inputs.length > 0) {
        cy.wrap($inputs)
          .first()
          .should("have.attr", "placeholder")
          .and("not.be.empty");
      }
    });
  });
});

describe('Profile Form Behavioral Test', () => {
  
  beforeEach(() => {
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();
    cy.clearCookies();
    cy.visit('http://localhost:5173/login');
    
    cy.get('input[type="email"]').type('artist_test@example.com');
    cy.get('input[type="password"]').type('password123');
    cy.contains('button', 'Login').click();

    cy.url().should('include', '/dashboard');
    cy.contains('nav a', 'Profile').click(); 
    
    cy.contains('h1', 'Your Profile').should('be.visible');
  });

  it('should enforce the maxLength bug fix on text inputs', () => {
    cy.contains('label', 'City').parent().find('input').as('cityInput');

    const excessivelyLongString = 'A'.repeat(60);
    cy.get('@cityInput').clear().type(excessivelyLongString);

    cy.get('@cityInput').should('have.value', 'A'.repeat(50));
  });

  it('should allow the user to update their bio and submit the form', () => {
    cy.contains('label', 'Bio').parent().find('textarea').as('bioInput');

    cy.get('@bioInput')
      .clear()
      .type('This is an automated test bio for grading purposes.');

    cy.contains('button', 'Update Profile').click();

    cy.contains('Profile updated successfully').should('be.visible');
  });

  it('should load pre-existing database values when the page opens', () => {
    cy.reload();

    cy.contains('label', 'Email').parent().find('input')
      .should('have.value', 'artist_test@example.com');

    cy.contains('label', 'Bio').parent().find('textarea')
      .should('have.value', 'This is an automated test bio for grading purposes.');
  });
});
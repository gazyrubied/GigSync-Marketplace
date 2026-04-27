# GigSync
> A two-sided marketplace engineered to streamline booking, communication, and financial tracking for independent artists and live music venues.

GigSync eliminates the chaotic back-and-forth of booking live music. Built specifically to connect independent artists with venues, the application provides a centralized platform to broadcast gig opportunities, discover local talent, instantly communicate, and export accurate financial data.

## Tech Stack & Architecture
* **Frontend:** React.js, Tailwind CSS, Vite
* **Backend & Database:** Firebase Authentication, Cloud Firestore (NoSQL)
* **Testing & QA:** Cypress 
* **Routing:** React Router DOM

## External Requirements

In order to build this project you first have to install:

- [Node.js](https://nodejs.org/en/)(version 18 or higher)
- [npm] (comes with Node.js)
- [Git]
- Firebase CLI (Run `npm install -g firebase-tools`)

## Setup
git clone https://github.com/SCCapstone/IronSpur.git
After cloning the repository, follow these one-time setup steps:
npm install

## Running

npm run dev

### Test Structure

**Before you start:** Make sure your app is running with `npm run dev` in another terminal.

- **Unit Tests**: Located in `/tests/unit/`
- **Behavioral Tests**: Located in `/tests/behavioral/`

### Running Unit Tests

Run unit tests with:

```
    npm test
```

Tests will run and show which tests pass (✓) and which fail (✗).

### Running Behavioral Tests

```

npm run cypress:run

```

### What the Tests Do

**Unit Tests**

- Test `validateEmail()` function with valid and invalid emails
- Test `isEmpty()` function with empty strings and various inputs

**Behavioral Tests**

- Test login page loads and accepts input
- Test create gig page loads and accepts input

### Adding More Tests

1. Add unit tests to `/tests/unit/` for new functions
2. Add behavioral tests to `/cypress/e2e/` for new user flows

### Pre-Commit Checklist

Before committing code:

1. Run `npm test`
2. Make sure all tests pass (green checkmarks)
3. If tests fail, fix the issue before pushing

## Authors

Chase Tegtmeier McCracken - chasedt@email.sc.edu

Rondasha Bonds - rgbonds@email.sc.edu

Barbarnas Sumpter Jr - bsumpter@email.sc.edu

Gazy Rubied - grubied@email.sc.edu

Jack Lucania - jlucania@email.sc.edu

```

```

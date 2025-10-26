# GigSync

GigSync is your all-in-one event planning app built specifically for musicians, bands, and DJs. Whether you're booking gigs, managing tour dates, or collaborating with venues and clients, GigSync keeps your schedule, setlists, and team communication in perfect harmony.

Your audience for the Readme.md are other developers who are joining your team.
Specifically, the file should contain detailed instructions that any developer
can follow to install, compile, run, and test your project. These are not only
useful to new developers, but also to you when you have to re-install everything
because your old laptop crashed. Also, the teachers of this class will be
following your instructions.

## External Requirements

In order to build this project you first have to install:

- [Node.js](https://nodejs.org/en/)(version 18 or higher)
- [npm] (comes with Node.js)
- [Git]

If possible, list the actual commands you used to install these, so the reader
can just cut-n-paste the commands and get everything setup.

You only need to add instructions for the OS you are using.

## Setup

After cloning the repository, follow these one-time setup steps:

//Clone the repository
git clone https://github.com/SCCapstone/IronSpur.git

//Install dependencies
npm install

//Create environment file
cp .env.example .env
//Edit .env with your Firebase configuration

Firebase Setup
Create a new Firebase project at (https://console.firebase.google.com)

Enable Authentication (Email/Password)

Create a Firestore Database

Copy your Firebase configuration and add it to .env:

## Running

Specify the commands for a developer to run the app from the cloned repo.

# Deployment

Webapps need a deployment section that explains how to get it deployed on the
Internet. These should be detailed enough so anyone can re-deploy if needed
. Note that you **do not put passwords in git**.

Mobile apps will also sometimes need some instructions on how to build a
"release" version, maybe how to sign it, and how to run that binary in an
emulator or in a physical phone.

# Testing

In 492 you will write automated tests. When you do you will need to add a
section that explains how to run them.

The unit tests are in `/test/unit`.

The behavioral tests are in `/test/casper/`.

## Testing Technology

In some cases you need to install test runners, etc. Explain how.

## Running Tests

Explain how to run the automated tests.

# Authors

Your names and emails

Chase Tegtmeier McCracken - chasedt@email.sc.edu
Rondasha Bonds - rgbonds@email.sc.edu uuuu

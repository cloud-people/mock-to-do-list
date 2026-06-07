# Mock To-Do List QA Automation Framework

## Overview

This project contains the QA test automation solution for the Mock To-Do List application.

The objective is to validate application quality through:

- End-to-End UI testing
- REST API testing
- Test data management
- Repeatable regression execution

Automation is implemented using Playwright with JavaScript.

---

## Application Under Test

Frontend:

http://localhost:4200

Backend:

http://localhost:3000

Technology stack:

- Angular frontend
- NestJS backend
- JSON file persistence

---

## Framework Structure

```
qa-tests

├── tests
│   ├── e2e
│   │    └── todo.spec.js
│   │
│   └── api
│        └── todo.api.spec.js
│
├── pages
│    └── TodoPage.js
│
├── fixtures
│    └── todos.seed.json
│
├── utils
│    ├── testData.js
│    └── seedDatabase.js
│
├── test-plan
│    └── Todo_Test_Plan.xlsx
│
├── globalSetup.js
├── playwright.config.js
└── README.md
```

---

## Test Design Approach

### UI Testing

The UI tests focus on critical user workflows:

- Create todo
- Edit todo
- Complete todo
- Delete todo
- Multiple todo creation

Implemented using Page Object Model to separate test logic from UI interactions.

I used the provided data-test attributes wherever available to reduce dependency on DOM structure and improve maintainability when UI changes.

---

## API Testing

API tests directly validate backend REST endpoints:

| Endpoint | Method |
|---|---|
| /todos/create | POST |
| /todos/list | GET |
| /todos/edit/:id | PUT |
| /todos/done/:id | PATCH |
| /todos/delete/:id | DELETE |

The API test validates the complete CRUD lifecycle.

---

## Test Data Strategy

The framework uses:

1. Seed data

A predefined JSON seed file:

```
fixtures/todos.seed.json
```

is copied into:

```
backend/todos.json
```

before execution.

This provides a predictable starting state.

2. Dynamic runtime data

Unique task names are generated during execution to avoid conflicts.

---

## Setup Instructions

Install dependencies:

```
npm install
```

Install Playwright browsers:

```
npx playwright install
```

---

## Running Tests

Run complete regression:

```
npx playwright test
```

Run only UI tests:

```
npx playwright test --project="UI Tests"
```

Run only API tests:

```
npx playwright test --project="API Tests"
```

---

## Test Report

Generate/open Playwright HTML report:

```
npx playwright show-report
```

---

## Current Automation Coverage

UI:

- Create Todo
- Edit Todo
- Complete Todo
- Delete Todo
- Multiple Todo Creation

API:

- Create Todo
- Retrieve Todo
- Update Todo
- Mark Done
- Delete Todo

---

## Notes

Given more time, next areas I would extend are automated coverage for remaining boundary scenarios, accessibility checks, cross-browser execution, and CI pipeline integration.
## Summary

Added a Playwright based QA test suite for the Mock To-Do List application after reviewing the available UI flows and backend APIs.

My focus was to cover the critical user workflows and API behavior with a maintainable structure rather than adding a large number of repetitive tests.

---

## What is included

### UI Automation

Added end-to-end tests for the main user journeys:

- Create a todo
- Update an existing todo
- Mark a todo as completed
- Delete a todo
- Create multiple todos

The UI layer follows a Page Object approach to keep selectors and page actions separate from test scenarios.

I avoided fixed waits and relied on Playwright auto-waiting/assertions wherever available to make the tests less dependent on UI structure changes.

---

### API Automation

Added API level validation using Playwright request capabilities.

Covered the complete todo lifecycle:

- Create todo
- Retrieve todo list
- Update todo
- Mark todo complete
- Delete todo

The API tests validate response codes and key response fields to confirm the backend state changes are happening as expected.

---

## Test Data Handling

Added a simple seed mechanism using the application's JSON storage approach.

The seed setup:

- Resets backend/todos.json before execution
- Provides a predictable starting state
- Avoids failures caused by leftover data from previous test runs

Dynamic test data is also generated during execution to avoid conflicts between runs.

---

## Project Structure

The test implementation is kept separately under:

qa-tests/

Included:

- UI tests
- API tests
- Page objects
- Test data utilities
- Seed fixtures
- Test plan worksheet
- Documentation

---

## Running Tests

Start backend and frontend services first.

Install dependencies:

npm install

Run all tests:

npx playwright test

Open HTML report:

npx playwright show-report

---

## Execution Summary

Latest local execution:

6 automated tests executed successfully.

- UI regression: Passed
- API workflow validation: Passed

---

## Additional Notes

The test plan includes both automated scenarios and additional identified coverage areas.

Given more time, I would extend automation coverage for remaining boundary scenarios, add accessibility checks, cross-browser execution, and CI integration.

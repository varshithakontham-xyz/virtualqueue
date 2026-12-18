# Code0 Development Log

This log records only development activities confirmed for the Frigga Cloud Software Developer Intern assessment. It does not include work performed by other AI tools or agents.

## 1. Repository Understanding

**Task/problem:** Understand the repository analysis and development assistance capabilities available through Code0.

**How Code0 was used:** I explored Code0 help and playbook material to learn about its repository exploration, debugging, testing, and review workflows.

**What Code0 helped identify or explain:** Code0 explained the available types of repository and development assistance.

**What I independently did or verified:** I confirmed the help/playbook information was about guidance and workflow support. No project files or application behavior were treated as changed based on this lookup.

**Final outcome:** I gained a clear understanding of the supported repository exploration and development workflows. No code implementation or project-file change resulted from this activity.

## 2. Backend Port and Project Copy Debugging

**Task/problem:** A backend process appeared to be running on port 5000, but authentication requests were being handled by the wrong VQueue backend copy and returning an authentication route error.

**How Code0 was used:** Code0 helped investigate the issue and identify that multiple copies of the VQueue project existed locally.

**What Code0 helped identify or explain:** Code0 identified the likely causes: an older backend process was occupying port 5000, and requests were reaching the wrong backend copy.

**What I independently did or verified:** I inspected the running Node processes, identified the old backend process, and stopped it. I then started the correct backend from `C:\Projects\vqueue-v2\backend`.

**Final outcome:** The correct backend for `C:\Projects\vqueue-v2\backend` was running on the intended port for further testing.

## 3. Backend Test-Coverage Analysis and Implementation

**Task/problem:** Identify meaningful missing tests for the VQueue backend without changing application behavior or adding unnecessary dependencies.

**How Code0 helped:** Code0 inspected `backend/package.json`, `backend/src/rules.js`, the existing test file, and the queue/admin routes. It identified the Node built-in test runner and isolated pure business-logic cases that could be tested safely.

**Changes made:** Code0 added `backend/tests/joinLogic.test.js` with 12 tests covering service lookup, join validation, waiting-time calculation, arrival recommendations, and registration validation. The test file did not change application source code or frontend files.

**What I independently verified:** I confirmed the project root and backend location, reviewed the existing test script and business rules, and reran the complete backend suite after the test file was added.

**Outcome:** The added coverage expanded the suite from 4 existing tests to 16 passing tests. Database-dependent scenarios such as joining, duplicate-token prevention, calling the next token, and completing or skipping tokens were identified as requiring an integration-test setup rather than pure unit tests.

## 4. Backend Test-Suite Execution and Verification

**Task/problem:** Verify that the existing and newly added backend tests pass when run with the project's actual test command.

**How Code0 helped:** Code0 ran the baseline suite, identified a failure in a new test fixture, corrected that fixture without changing business logic, and reran the full suite.

**Changes made:** No application code was changed. The correction was limited to the new test file's registration test data.

**What I independently verified:** I independently reran `npm test` from `C:\Projects\vqueue-v2\backend` using the existing `"test": "node --test tests/*.test.js"` script. The run reported 16 tests, 16 passed, 0 failed, and 0 skipped.

**Outcome:** The complete backend test suite passed under the Node built-in test runner. The result confirmed the pure-logic test coverage added in activity 3.

## Assessment Activity Count

The assessment requires 3–5 development activities. This log documents four confirmed activities. No application business logic was changed during the test-coverage work.

## Activity 1: Client Management API Review

### Objective
Review the Client Management module for CRUD functionality, MVC architecture, input validation, error handling and security.

### Tool Used
Code0 (CodeZero VS Code Extension) with GitHub Copilot as the AI provider.

### Files Reviewed
- backend/models/Client.js
- backend/controllers/clientController.js
- backend/routes/clientRoutes.js
- backend/server.js

### How Code0 Helped
- Explained the CRUD operations and API route wiring.
- Reviewed the Mongoose schema and field validations.
- Analysed HTTP status codes and controller error handling.
- Identified potential security, validation and performance issues.
- Suggested improvements for maintainability.

### Issues Identified
- Missing authentication and authorization.
- Unrestricted request-body updates.
- Missing phone number validation.
- Potential duplicate email addresses.
- Missing explicit ObjectId validation.
- Exposure of raw database error messages.
- Partial updates implemented using PUT.
- Missing pagination.

### Independent Verification
- Tested client creation using POST in Postman.
- Tested retrieval using GET requests.
- Tested client updates using PUT.
- Tested client deletion using DELETE.
- Verified client data storage in MongoDB Atlas.
- Confirmed successful completion of Client CRUD API tests.

### Final Outcome
The basic Client Management CRUD API was successfully tested. Code0 confirmed the route wiring and identified actionable security and validation improvements. These improvements are planned for the backend security and refactoring phase.## Activity 3: Dashboard API Review and Security Analysis

### Objective
Review the Dashboard API for calculation accuracy, performance, security and maintainability.

### Tool Used
Code0 (CodeZero VS Code Extension) with GitHub Copilot as the AI provider.

### How Code0 Helped
- Explained concurrent database queries using Promise.all().
- Reviewed MongoDB aggregation using $group, $sum and $avg.
- Analysed financial statistics and project progress calculations.
- Reviewed empty database handling and division-by-zero protection.
- Performed a read-only security and performance review.

### Issues Identified
- Missing authentication and authorization on the dashboard endpoint.
- Unrestricted CORS configuration.
- Potential database performance issues due to repeated queries.
- Missing rate limiting.
- Potential deadline and legacy data calculation edge cases.

### Independent Verification
- Pending: compare dashboard statistics with MongoDB records.
- Pending: verify financial calculations and project status counts.
- Pending: test empty database and zero-budget scenarios.
- Pending: verify authentication after JWT implementation.

### Final Outcome
Code0 completed a read-only review and identified actionable improvements. No files were modified and the .env file was not accessed. Security improvements are planned for the next development phase. Independent testing results will be added after verification.
## Activity 2: Project Management API Review

### Objective
Review the Project Management module for database
relationships, CRUD functionality, financial calculations,
input validation, security and data integrity.

### Tool Used
Code0 (CodeZero VS Code Extension) with GitHub Copilot
as the AI provider.

### Files Reviewed
- backend/models/Project.js
- backend/controllers/projectController.js
- backend/routes/projectRoutes.js

### How Code0 Helped
- Explained the many-to-one relationship between
  projects and clients.
- Reviewed MongoDB ObjectId references and populate().
- Explained the pendingAmount virtual field.
- Reviewed payment and deadline validation.
- Verified ObjectId validation and HTTP status codes
  through code inspection.
- Identified potential data integrity, security and
  performance issues.
- Suggested improvements to database architecture
  and API design.

### Issues Identified
- Client deletion can leave orphaned project references.
- Missing authentication and ownership authorization.
- Client email exposure through populated responses.
- Potential floating-point currency rounding issues.
- Missing index on the project client reference.
- Missing pagination and filtering.
- Missing field-length and integer progress validation.
- Partial updates implemented using PUT.
- Potential race conditions during project creation
  and reassignment.

### Independent Verification
- Tested project creation with a valid client ID.
- Verified rejection of a nonexistent client.
- Tested retrieval of all projects.
- Tested retrieval of an individual project.
- Verified populated client information.
- Verified automatic pendingAmount calculation.
- Tested project progress and payment updates.
- Tested rejection of overpayments.
- Tested rejection of progress above 100%.
- Tested invalid deadline validation.
- Tested malformed project ID validation.
- Tested project deletion and missing project responses.

### Final Outcome
The Project Management API successfully passed the
reported manual CRUD and validation tests.

Code0 helped identify potential security, performance
and data integrity improvements.

Authentication, ownership authorization and client
deletion safeguards are planned for the upcoming
backend security and refactoring phase.
## Activity 3: Dashboard API Review and Security Analysis

### Objective
Review the Dashboard API for calculation accuracy, performance, security and maintainability.

### Tool Used
Code0 (CodeZero VS Code Extension) with GitHub Copilot as the AI provider.

### How Code0 Helped
- Explained concurrent database queries using Promise.all().
- Reviewed MongoDB aggregation using $group, $sum and $avg.
- Analysed financial statistics and project progress calculations.
- Reviewed empty database handling and division-by-zero protection.
- Performed a read-only security and performance review.

### Issues Identified
- Missing authentication and authorization on the dashboard endpoint.
- Unrestricted CORS configuration.
- Potential database performance issues due to repeated queries.
- Missing rate limiting.
- Potential deadline and legacy data calculation edge cases.

### Independent Verification
- Pending: compare dashboard statistics with MongoDB records.
- Pending: verify financial calculations and project status counts.
- Pending: test empty database and zero-budget scenarios.
- Pending: verify authentication after JWT implementation.

### Final Outcome
Code0 completed a read-only review and identified actionable improvements. No files were modified and the .env file was not accessed. Security improvements are planned for the next development phase. Independent testing results will be added after verification.
## Activity 5: Frontend and Backend Integration Review

### Objective
Review React architecture, API integration,
authentication, form validation, responsiveness
and application security.

### Tool Used
Code0 VS Code Extension with GitHub Copilot.

### Files Reviewed
- frontend/src/App.jsx
- frontend/src/pages/AuthPage.jsx
- frontend/src/services/api.js
- frontend/src/workspace/
- Backend authentication middleware
- Backend API controllers and routes

### How Code0 Helped
- Analysed React component architecture.
- Reviewed Axios API integration.
- Examined JWT authentication handling.
- Reviewed frontend and backend validation.
- Analysed dashboard financial calculations.
- Reviewed responsive CSS and state management.
- Identified security and performance limitations.
- Suggested independent testing scenarios.

### Issues Identified
- Missing server-side JWT revocation.
- Session loss after browser refresh.
- Missing API URL fallback.
- Duplicated authentication error handling.
- Limited pagination scalability.
- Registration email enumeration.
- Missing automated frontend tests.

### Independent Verification
- Confirmed the login interface renders.
- Confirmed successful dashboard operation.
- Additional security, responsiveness and
  integration tests are pending.

### Final Outcome
Code0 completed a source-level review and
identified actionable improvements.

Implementation and independent verification
of the recommended fixes are pending.
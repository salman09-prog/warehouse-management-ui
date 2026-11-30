# AI Usage and Verification

## 1. AI Tools Used

ChatGPT was used as an AI development assistant during the planning, implementation, debugging, testing preparation, deployment and documentation stages of this project.

AI assistance was permitted by the assessment brief.

The submitted application and its final behaviour remain my responsibility.

## 2. How AI Assistance Was Used

### Requirements analysis and planning

ChatGPT helped interpret the assessment brief and break the work into implementation milestones.

The assistance included identifying the required workflows, user roles, data relationships, validation rules, evaluation setup requirements and submission deliverables.

### Backend development

AI assistance was used for Django and Django REST Framework implementation work, including:

- Database model and relationship design.
- Role-based access control.
- Session authentication and CSRF handling.
- Warehouse API endpoints.
- Pallet loading and unloading logic.
- Database validation and transaction handling.
- Reproducible demo-data seeding.
- SQLite and PostgreSQL configuration.

### Frontend development

AI assistance supported React and TypeScript implementation, including:

- Authentication state management.
- Role-aware navigation.
- Protected application pages.
- Warehouse map and occupancy display.
- Pallet inventory and details.
- Loading and unloading workflows.
- Shuttle status display.
- Auditor dashboard and charts.
- Admin user management.
- Responsive layout and API integration.

### Debugging and deployment

ChatGPT was used to investigate and resolve development and deployment issues, including:

- API and frontend connectivity.
- Session and CSRF behaviour.
- CORS configuration.
- Vercel API proxy and SPA routing behaviour.
- Hosted database configuration.
- Demo-user initialization and deployment verification.

### Testing and evaluation preparation

AI assistance was used to design and review testing workflows and prepare the application for the evaluator's local execution conventions.

This included:

- Demo-account seeding through environment variables.
- SQLite fresh-database setup.
- Playwright test preparation.
- Evaluator-provided base URL and credential handling.
- JSON reporter configuration.
- Documentation of installation, migration, seeding and execution.

### Documentation

ChatGPT assisted with preparing the project README, architecture/design explanation, environment setup instructions and this AI usage disclosure.

## 3. Verification Performed

AI-generated suggestions and code were checked against the implementation and by running the application.

Verification activities included:

- Reviewing relevant backend and frontend source files.
- Running Django migrations and the demo seed command.
- Testing the repeatability of demo-data initialization.
- Checking API authentication and permission behaviour.
- Testing warehouse loading and unloading workflows.
- Checking the application's hosted UI-to-API connection.
- Running browser-based application checks.
- Running the Playwright end-to-end suite.

The latest local Playwright execution reported:

- 9 tests passed.
- 0 tests failed.

The UI and API were started independently for the test execution.

The passing result is evidence for those executed test cases, not a claim that every possible edge case or production scenario has been tested.

## 4. Corrections and Engineering Decisions

AI suggestions were not treated as automatically correct.

Implementation decisions and corrections included:

- Verifying API routing and proxy behaviour when the frontend's SPA fallback initially interfered with API requests.
- Checking that authentication requests preserved the session cookie and CSRF token.
- Verifying that demo credentials are supplied through environment variables rather than committed source code.
- Checking that the seed command preserves existing non-demo accounts and does not unnecessarily reset warehouse records.
- Comparing the documentation against the actual Django models, services, serializers and frontend integration.
- Adapting the frontend's test configuration to the assessment's requirements rather than relying only on the original local test setup.

## 5. Human Review and Responsibility

I am responsible for the submitted source code, architecture, database state, deployment and documentation.

AI assistance was used to speed up implementation and investigation, but the application was run and tested as an integrated frontend, API and database system.

I am responsible for explaining the submitted implementation, its design decisions, its limitations and any issues identified during review.

## 6. Remaining Limitations

The application is a simplified warehouse assessment implementation.

Known scope limitations include:

- No physical shuttle hardware integration.
- No actual hardware telemetry or battery simulation.
- Immediate logical load/unload operations rather than physical movement.
- Synthetic historical occupancy for the preceding six days.
- Polling rather than WebSockets for live warehouse updates.
- Free-tier hosting limitations, including possible cold starts and database expiry.

No claim is made that AI-generated output or passing tests guarantee production readiness.


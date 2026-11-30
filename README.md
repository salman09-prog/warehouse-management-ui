# Warehouse Management System

A full-stack Warehouse Management System built with React, TypeScript and Django REST Framework. The application provides warehouse occupancy monitoring, pallet inventory management, stock loading and unloading, shuttle status monitoring, role-based access control and historical occupancy analytics.

The application models a 5×5 warehouse grid with 25 locations. A1 is the transfer point, while the remaining 24 locations are used for pallet storage.

## Live Application

| Service | URL |
|---|---|
| Frontend | https://warehouse-management-ui-nine.vercel.app |
| Login page | https://warehouse-management-ui-nine.vercel.app/login |
| Backend API | https://warehouse-management-api-3yrh.onrender.com |
| API health check | https://warehouse-management-api-3yrh.onrender.com/health/ |

## Repositories

- **Frontend:** https://github.com/salman09-prog/warehouse-management-ui
- **Backend:** https://github.com/salman09-prog/warehouse-management-api
- **Backend setup documentation:** [API README](https://github.com/salman09-prog/warehouse-management-api/blob/main/README.md)

## Features

### Warehouse Overview

- Interactive 5×5 warehouse grid with locations A1–E5.
- A1 is clearly distinguished as the transfer point.
- 24 storage locations with one-pallet-per-location capacity.
- Green indicates free storage and red indicates occupied storage.
- Selecting an occupied location provides pallet information.
- Occupancy statistics include total capacity, occupied locations, free locations and occupancy percentage.
- Automatic refresh every three seconds to reflect changes from other sessions.

### Inventory Management

- View registered pallets and their current storage locations.
- Inspect pallet number, barcode, product name, quantity and stock status.
- View pallet movement history.

### Stock Operations

- Load pallets into available storage locations.
- Unload pallets from occupied storage locations.
- Validate input and destination availability.
- Display operation success and failure messages.
- Preserve pallet records and movement history after unloading.

### Shuttle Monitoring

- View the registered shuttle identifier.
- View its database-backed operating status and battery percentage.

### Auditor Dashboard

- Current warehouse occupancy and available capacity.
- Historical occupancy and free-capacity chart.
- Pallet statistics and stock distribution.
- Read-only access for auditors.

### User Administration

- Admin-only user management.
- Create users and assign auditor or technician roles.
- Update user information and reset passwords.
- Remove user access.

## User Roles

| Role | Access |
|---|---|
| Admin | Warehouse inspection, stock operations, auditor dashboard and user administration |
| Auditor | Warehouse inspection and read-only auditor dashboard |
| Technician | Warehouse inspection and stock loading/unloading |

Access restrictions are enforced by the backend API as well as reflected in the frontend navigation and protected pages.

## Technology Stack

### Frontend

- React 19
- TypeScript
- Vite 8
- React Router
- Axios
- Recharts
- Lucide React
- Playwright

### Backend

See the [API repository README](https://github.com/salman09-prog/warehouse-management-api) for backend dependencies, Python version, database configuration and setup instructions.

## Prerequisites

- Node.js 22.12 or newer (or Node.js 20.19+).
- npm.
- Python 3.13.x for local backend execution.
- Git.

Vite's supported Node.js versions are documented in the [official Vite guide](https://vite.dev/guide/).

## Local Development Setup

The frontend and backend are maintained in separate repositories.

### 1. Clone the frontend

```bash
git clone https://github.com/salman09-prog/warehouse-management-ui.git
cd warehouse-management-ui
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure frontend environment

Create a `.env` file in the UI repository root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

The frontend uses this value as its API base URL.

For local development, the backend must allow the frontend origin through CORS and CSRF trusted-origin settings.

### 4. Prepare and start the backend

Clone the backend repository separately:

```bash
git clone https://github.com/salman09-prog/warehouse-management-api.git
cd warehouse-management-api
```

Follow the backend's [README setup instructions](https://github.com/salman09-prog/warehouse-management-api/blob/main/README.md).

The backend setup includes:

1. Creating a Python virtual environment.
2. Installing `requirements.txt`.
3. Configuring SQLite and the required evaluation credentials.
4. Running database migrations.
5. Running the reproducible demo seed command.

The backend can then be started using:

```bash
python manage.py runserver 127.0.0.1:8000 --noreload
```

### 5. Start the frontend

In the UI repository:

```bash
npm start
```

The Vite development server uses:

- `HOST` to configure the bind address.
- `PORT` to configure the development server port.
- Default host: `127.0.0.1`.
- Default port: `5173`.

The application will normally be available at:

http://127.0.0.1:5173

### 6. Build the frontend

```bash
npm run build
```

## Demo Accounts

The hosted demonstration uses three role-specific accounts.

| Role | Username |
|---|---|
| Admin | `demo_admin` |
| Auditor | `demo_auditor` |
| Technician | `demo_technician` |

Hosted passwords are deliberately not included in this repository. They are provided separately through the assessment submission form.

For local evaluation, the backend seed command and Playwright suite use environment-supplied `EVAL_*` variables. See the backend README for the complete setup.

## Playwright End-to-End Tests

The UI repository includes a candidate-authored Playwright suite under `tests/e2e`.

The tests use Chromium and exercise the running frontend and API.

### Install Chromium

```bash
npx playwright install chromium
```

### Start the applications

Start Django and Vite independently before running Playwright.

The Playwright configuration does not start a competing development server.

### Test configuration

The suite supports the following environment variables:

| Variable | Purpose |
|---|---|
| `UI_BASE_URL` | Base URL of the running frontend |
| `BASE_URL` | Alternative frontend test URL |
| `API_BASE_URL` | Base URL of the backend API |
| `EVAL_ADMIN_USERNAME` | Admin test username |
| `EVAL_ADMIN_PASSWORD` | Admin test password |
| `EVAL_AUDITOR_USERNAME` | Auditor test username |
| `EVAL_AUDITOR_PASSWORD` | Auditor test password |
| `EVAL_TECHNICIAN_USERNAME` | Technician test username |
| `EVAL_TECHNICIAN_PASSWORD` | Technician test password |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Full JSON test report output path |

The test suite reads role credentials from environment variables rather than embedding hosted passwords in test source files.

### Run the test suite

```bash
npm test
```

The command runs Playwright non-interactively using Chromium and returns an appropriate process exit code.

### Recorded test result

Latest local test execution:

- **Passed:** 9
- **Failed:** 0

The suite was executed against the independently running local UI and API.

The Playwright JSON reporter records the complete test report. Its output path can be configured with `PLAYWRIGHT_JSON_OUTPUT_FILE`.

The suite's passing result should not be interpreted as proof that every possible application scenario has been tested.

## API Overview

The backend exposes REST endpoints for:

- Authentication and session management.
- Warehouse map and location details.
- Pallet listing and pallet details.
- Loading and unloading operations.
- Shuttle status.
- Occupancy history.
- Admin user management.

See the [backend README](https://github.com/salman09-prog/warehouse-management-api/blob/main/README.md) for the endpoint listing and API setup.

## Data and Deployment

- Warehouse records, user accounts, pallet information and movement history are stored in a relational database.
- SQLite is supported for local evaluation.
- PostgreSQL is used by the hosted backend through `DATABASE_URL`.
- The frontend is hosted on Vercel.
- The backend is hosted on Render.

The hosted services use free-tier infrastructure. Cold starts and provider-imposed database expiry may affect availability. No hardware integration is included.

## Design and AI Documentation

- [Design decisions and architecture](./DESIGN.md)
- [AI usage and verification](./AI_USAGE.md)

## Known Limitations

- Shuttle movement is represented as an immediate logical operation; physical hardware is not connected.
- Shuttle status and battery readings are database-backed demonstration values, not live hardware telemetry.
- Historical occupancy includes synthetic sample data for the six preceding days and a live current-day snapshot.
- The application uses polling rather than WebSockets for warehouse state updates.
- Free-tier hosting may introduce cold starts and database-lifecycle limitations.


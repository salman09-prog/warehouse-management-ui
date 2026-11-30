# Design Document — Warehouse Management System

## 1. Project Overview

The Warehouse Management System is a full-stack application for monitoring and managing a simplified 5×5 warehouse.

The application supports three user roles:

- Admin
- Auditor
- Technician

The primary workflows are warehouse inspection, pallet loading, pallet unloading, inventory inspection, shuttle monitoring and occupancy analytics.

The implementation uses a React + TypeScript frontend and a Django REST Framework backend. The backend owns the business rules, access control and persistent warehouse state.

## 2. Interpretation and Assumptions

The assessment describes a simplified warehouse rather than a physical automation system. The following assumptions were used to translate the brief into an implementation.

### Warehouse layout

- The warehouse contains 25 locations arranged in five rows and five columns.
- Columns are A–E and rows are 1–5.
- A1 is the unique transfer point.
- The remaining 24 locations are storage locations.
- Each storage location can contain at most one current pallet.
- A1 is not counted as warehouse storage capacity.

### Pallet loading

Loading is represented as an immediate operation from the transfer point A1 to a selected free storage location.

The application does not maintain a separate temporary pallet-tray state at A1 because the assessment does not require a separate transfer lifecycle.

### Pallet unloading

Unloading represents the pallet leaving warehouse stock through A1.

The pallet record is retained for inspection and movement history, while its current storage location is cleared.

### Shuttle

One database-backed shuttle is sufficient for the assessment. The system does not communicate with physical hardware.

### Historical occupancy

The six preceding days of chart history are synthetic sample snapshots. The current day's snapshot is calculated from actual warehouse stock.

These sample historical values are intended for demonstration and are not reconstructed from historical stock movements.

## 3. Application Architecture

The application uses a separate frontend and backend architecture.

### Frontend

The frontend is a React single-page application built with TypeScript and Vite.

Its responsibilities include:

- Rendering the warehouse map and application screens.
- Managing the authenticated user interface state.
- Displaying role-specific navigation and protected pages.
- Submitting pallet load/unload requests.
- Displaying API responses and errors.
- Showing warehouse statistics, inventory and occupancy charts.
- Polling the backend for updated warehouse data.

Axios is used for HTTP requests. The API client sends cookies using `withCredentials` and includes the CSRF token for protected write requests.

React Router handles application navigation and role-based page guards.

### Backend

The backend uses Django REST Framework.

Its responsibilities include:

- Authenticating users using Django sessions.
- Enforcing application-role permissions.
- Validating incoming request data.
- Applying warehouse business rules.
- Persisting warehouse and account state.
- Recording stock movements.
- Updating current-day occupancy snapshots.
- Returning warehouse information and analytics.

Business logic for stock operations is separated into warehouse service functions rather than being implemented entirely inside API views.

### Database

The application supports:

- SQLite for local evaluation.
- PostgreSQL for hosted deployment.

Both database environments use the same Django models and migrations.

The database URL takes precedence when `DATABASE_URL` is configured. Otherwise, SQLite is used, with the file path controlled by `SQLITE_PATH`.

## 4. Data Model and Relationships

### User

The application uses a custom Django user model extending `AbstractUser`.

Additional fields:

- `role`: ADMIN, AUDITOR or TECHNICIAN.
- `is_demo`: identifies evaluation/demo accounts.

The normal Django authentication system manages password hashing and session authentication.

### Location

Represents one warehouse-grid location.

Important fields:

- `code`
- `row`
- `column`
- `kind`

Location kinds:

- TRANSFER
- STORAGE

Database constraints enforce valid rows and columns, valid transfer-point placement and unique coordinates.

The transfer location is A1. The remaining 24 locations are storage locations.

### Pallet

Represents a pallet and its current warehouse stock state.

Important fields:

- `pallet_number`
- `barcode`
- `product_name`
- `quantity`
- `status`
- `current_location`
- `is_demo`
- `created_at`
- `loaded_at`
- `unloaded_at`

Pallet statuses:

- IN_STOCK
- UNLOADED

Pallet numbers and barcodes are unique.

The current location is a nullable one-to-one relationship with Location. This prevents more than one pallet from being assigned to the same current location.

Database constraints enforce positive quantity and consistency between pallet status, current location and unloading timestamp.

An IN_STOCK pallet must have a current location and no unloading timestamp.

An UNLOADED pallet must have no current location and must have an unloading timestamp.

### StockMovement

Records every loading and unloading operation.

Important fields:

- `pallet`
- `from_location`
- `to_location`
- `movement_type`
- `actor`
- `occurred_at`

Movement types:

- LOAD
- UNLOAD

A movement links the affected pallet, source location, destination location and the user responsible for the operation.

This allows pallet movement history to remain available after the pallet has been unloaded.

### Shuttle

Represents the warehouse shuttle.

Important fields:

- `identifier`
- `status`
- `battery_percentage`
- `updated_at`

The battery percentage is constrained to the range 0–100.

The assessment requires the application to display shuttle data, not simulate or control physical equipment.

### OccupancySnapshot

Stores daily warehouse occupancy information.

Important fields:

- `snapshot_date`
- `occupied_count`
- `free_count`
- `source`
- `captured_at`

The source identifies whether a snapshot is SYNTHETIC or LIVE.

Database constraints enforce the capacity relationship:

`occupied_count + free_count = 24`

There can be only one snapshot for a given date.

## 5. Main Application Workflows

### 5.1 Authentication

1. The user opens the login page.
2. The frontend requests a CSRF token.
3. The user submits their username and password.
4. The backend authenticates the user.
5. Django creates an authenticated session.
6. The frontend stores the authenticated user's role in application state.
7. The frontend shows the appropriate navigation for that role.

Session cookies are used instead of storing authentication credentials in browser local storage.

### 5.2 Loading a pallet

1. An admin or technician opens stock operations.
2. The user provides the pallet number, barcode, product name, quantity and destination.
3. The backend validates the input through a request serializer.
4. The destination must be a valid storage location.
5. The service executes the operation inside a database transaction.
6. The destination location is locked where supported by the database.
7. The backend checks that the destination is free.
8. Duplicate pallet numbers and barcodes are rejected.
9. The pallet is created with IN_STOCK status.
10. A LOAD movement is recorded from A1 to the destination.
11. Today's live occupancy snapshot is recalculated.
12. The frontend refreshes the warehouse map and displays the result.

### 5.3 Unloading a pallet

1. An admin or technician selects an occupied storage location.
2. The backend validates the location.
3. The service locks and retrieves the location and its current pallet inside a transaction.
4. The pallet is changed to UNLOADED.
5. Its current location is set to null.
6. The unloading timestamp is recorded.
7. An UNLOAD movement is recorded from the storage location to A1.
8. Today's occupancy snapshot is recalculated.
9. The frontend refreshes warehouse state.

The pallet record is preserved rather than deleted.

### 5.4 Warehouse map updates

The frontend initially requests the warehouse map when the page loads.

While the page remains active, it polls the backend every three seconds.

This allows another user's operation to appear without requiring a page refresh.

Polling was selected instead of WebSockets because it is simpler and appropriate for the small update volume and requirements of this assessment.

### 5.5 Auditor dashboard

The auditor dashboard requests:

- Current warehouse map and occupancy.
- Pallet records.
- Occupancy snapshots.

The frontend displays current stock statistics and historical occupancy information.

The dashboard is available to auditors and admins. The backend independently checks the caller's role before returning occupancy history.

## 6. Authorization and Permissions

Permissions are enforced at the API layer. Frontend navigation restrictions improve usability but are not treated as a security boundary.

| Feature | Admin | Auditor | Technician |
|---|---|---|---|
| View warehouse map | Yes | Yes | Yes |
| View pallet information | Yes | Yes | Yes |
| View shuttle status | Yes | Yes | Yes |
| Load pallets | Yes | No | Yes |
| Unload pallets | Yes | No | Yes |
| View occupancy dashboard | Yes | Yes | No |
| Manage users | Yes | No | No |
| Reset user passwords | Yes | No | No |
| Remove user access | Yes | No | No |

The backend uses role-specific permission classes:

- `IsAdmin`
- `IsTechnicianOrAdmin`
- `IsAuditorOrAdmin`

Stock operations are restricted to active admin and technician accounts.

Authentication is required for the warehouse map, inventory inspection, pallet details and shuttle information.

## 7. Validation and Safeguards

The application validates important warehouse constraints at the request, service and database levels.

### Input validation

- Pallet number and barcode are trimmed and normalized to uppercase.
- Product name is trimmed.
- Quantity must be a positive integer.
- Location codes must follow the A1–E5 format.
- A loading destination must be a storage location.

### Warehouse rules

- A1 cannot be used as a storage destination.
- An occupied location cannot receive another pallet.
- Duplicate pallet numbers are rejected.
- Duplicate barcodes are rejected.
- An empty location cannot be unloaded.
- Only active users with appropriate roles can perform stock operations.

### Persistence and consistency

Stock operations use database transactions so that related state changes are committed together.

The database also enforces unique pallet identifiers, unique barcodes, one pallet per current location, valid location coordinates, positive pallet quantities and valid occupancy totals.

### Conflict and failure handling

Expected business-rule failures are returned as API errors.

For example:

- Invalid destination.
- Occupied destination.
- Duplicate pallet number.
- Duplicate barcode.
- Empty unload location.
- Existing-data conflicts.

Database integrity conflicts are handled without silently overwriting warehouse records.

For SQLite database-lock conditions, the backend returns a conflict response asking the client to refresh and retry.

## 8. Historical Occupancy Definition

The seven-day occupancy chart is built from daily snapshots.

On a fresh evaluation database, the seed command creates six synthetic snapshots for the preceding six calendar days.

The seeded synthetic occupied counts are:

`5, 7, 6, 9, 8, 10`

The free count for each date is calculated as:

`free_count = 24 - occupied_count`

The current day's snapshot is different: it is calculated from actual active pallets currently assigned to storage locations.

After a successful load or unload operation, today's live snapshot is updated.

Therefore:

- Historical synthetic dates provide reproducible example data.
- Today's value represents the actual current warehouse state.
- Historical sample values are not derived from the movement ledger.
- The chart is a daily snapshot view, not a second-by-second occupancy timeline.

The seed command avoids unnecessarily overwriting existing preceding-day snapshots on repeated execution and refreshes the current day's live snapshot.

## 9. Deployment and Environment Decisions

The project is deployed using:

- Vercel for the frontend.
- Render for the backend.
- PostgreSQL for persistent hosted database storage.

The local evaluation environment uses SQLite through `SQLITE_PATH`.

The hosted database uses `DATABASE_URL`.

The API uses session authentication, CSRF protection, CORS configuration and secure cookie settings for production.

The project uses separate frontend and backend repositories to make each application independently installable, runnable and reviewable.

## 10. Trade-offs

### Polling instead of WebSockets

Three-second polling provides sufficiently frequent updates for this small application and avoids additional infrastructure.

The trade-off is repeated HTTP requests even when warehouse state has not changed.

### Immediate logical operations

Loading and unloading complete immediately in the application. A real shuttle movement lifecycle is outside the assessment scope.

### SQLite for evaluation

SQLite makes local evaluation and fresh-database setup straightforward.

PostgreSQL is used for the hosted environment. Database-specific locking behaviour differs, so local SQLite does not provide identical concurrent-write behaviour to PostgreSQL.

### Synthetic historical information

Historical sample snapshots make the dashboard reproducible without needing seven days of real usage.

The trade-off is that preceding-day values are demonstration data, not verified operational history.

## 11. Limitations and Deferred Work

The following are outside the submitted implementation:

- Physical shuttle hardware integration.
- Real-time shuttle telemetry.
- Actual movement animations.
- WebSocket-based live updates.
- Production-grade warehouse automation.
- A real historical event reconstruction or reporting pipeline.

The system is intentionally scoped to the assessment's simplified warehouse workflows.

